"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSessionUser } from "@/features/auth/server/session";
import {
  errorState,
  fieldErrorsFrom,
  type ActionState,
} from "@/lib/action-state";
import { routes } from "@/lib/routes";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isIsoDate, isoWeekday, todayIn } from "./domain/dates";
import {
  bulkDeadlinesInputSchema,
  capacityLimits,
  deadlineInputSchema,
  deadlineLimits,
  dueDateProblem,
  focusSessionInputSchema,
  focusSettingsInputSchema,
  hoursToMinutes,
  profileInputSchema,
  stepToggleInputSchema,
  taskStatusInputSchema,
} from "./domain/validation";
import { defaultDifficulty, isDifficulty, type Difficulty, type TaskStatus } from "./domain/tasks";
import { afterProgress } from "@/features/social/server/progress-hook";
import { demoKeyFor, seedDemoData } from "./server/demo";
import {
  RepositoryError,
  deleteDeadline as removeDeadline,
  getDeadline,
  getProfile,
  insertDeadline,
  insertDeadlines,
  logProgress,
  setStepDone,
  setWeeklyOverride,
  updateDeadline as patchDeadline,
  updateProfile,
} from "./server/repository";

/** Result for actions called directly from buttons rather than forms. */
export type MutationResult<Data = undefined> =
  | { ok: true; data?: Data }
  | { ok: false; code: string };

async function context() {
  const user = await requireSessionUser();
  const supabase = await createSupabaseServerClient();
  return { user, supabase };
}

async function todayFor(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  userId: string,
) {
  const profile = await getProfile(supabase, userId, "CitiCho");
  return todayIn(profile.timeZone);
}

function refreshApp() {
  revalidatePath(routes.dashboard, "layout");
}

function codeOf(error: unknown): string {
  return error instanceof RepositoryError ? error.code : "save_failed";
}

// ---------------------------------------------------------------------------
// Deadlines
// ---------------------------------------------------------------------------

function readDeadlineForm(formData: FormData) {
  return deadlineInputSchema.safeParse({
    title: formData.get("title"),
    dueDate: formData.get("dueDate"),
    estimatedHours: formData.get("estimatedHours"),
    difficulty: formData.get("difficulty") ?? undefined,
    description: formData.get("description") ?? undefined,
  });
}

export async function createDeadline(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = readDeadlineForm(formData);
  if (!parsed.success) return errorState("invalid_input", fieldErrorsFrom(parsed.error));

  const { user, supabase } = await context();
  try {
    const problem = dueDateProblem(parsed.data.dueDate, await todayFor(supabase, user.id));
    if (problem) return errorState("invalid_input", { dueDate: problem });

    await insertDeadline(supabase, {
      title: parsed.data.title,
      description: parsed.data.description,
      dueDate: parsed.data.dueDate,
      estimatedMinutes: hoursToMinutes(parsed.data.estimatedHours),
      difficulty: parsed.data.difficulty,
    });
    refreshApp();
    return { status: "success", code: "deadline_created" };
  } catch (error) {
    return errorState(codeOf(error));
  }
}

export type BulkCreateResult =
  | { ok: true; data: { count: number } }
  | { ok: false; code: string; rows?: Record<number, Record<string, string>> };

/**
 * Saves the tasks reviewed in the assistant list. Every row is checked
 * first, so a mistake in one row saves nothing and points at that row.
 */
export async function createDeadlines(input: { tasks: unknown[] }): Promise<BulkCreateResult> {
  const parsed = bulkDeadlinesInputSchema.safeParse(input);
  if (!parsed.success) {
    const rows: Record<number, Record<string, string>> = {};
    for (const issue of parsed.error.issues) {
      const [, row, field] = issue.path;
      if (typeof row === "number" && typeof field === "string") {
        (rows[row] ??= {})[field] ??= issue.message;
      }
    }
    return { ok: false, code: "invalid_input", rows };
  }

  const { user, supabase } = await context();
  try {
    const today = await todayFor(supabase, user.id);
    const rows: Record<number, Record<string, string>> = {};
    parsed.data.tasks.forEach((task, index) => {
      const problem = dueDateProblem(task.dueDate, today);
      if (problem) rows[index] = { dueDate: problem };
    });
    if (Object.keys(rows).length) return { ok: false, code: "invalid_input", rows };

    const created = await insertDeadlines(
      supabase,
      parsed.data.tasks.map((task) => ({
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        estimatedMinutes: hoursToMinutes(task.estimatedHours),
        difficulty: task.difficulty,
      })),
    );
    refreshApp();
    return { ok: true, data: { count: created.length } };
  } catch (error) {
    return { ok: false, code: codeOf(error) };
  }
}

const identitySchema = z.object({
  id: z.uuid(),
  version: z.coerce.number().int().positive(),
});

export async function updateDeadline(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const identity = identitySchema.safeParse({
    id: formData.get("id"),
    version: formData.get("version"),
  });
  const parsed = readDeadlineForm(formData);
  if (!identity.success) return errorState("not_found");
  if (!parsed.success) return errorState("invalid_input", fieldErrorsFrom(parsed.error));

  const { user, supabase } = await context();
  try {
    const current = await getDeadline(supabase, user.id, identity.data.id);
    const problem = dueDateProblem(
      parsed.data.dueDate,
      await todayFor(supabase, user.id),
      current.dueDate,
    );
    if (problem) return errorState("invalid_input", { dueDate: problem });

    const estimatedMinutes = hoursToMinutes(parsed.data.estimatedHours);
    // Lowering the estimate below the work already done finishes the task.
    const completedMinutes = Math.min(current.completedMinutes, estimatedMinutes);
    const finishes = completedMinutes >= estimatedMinutes && current.status !== "done";
    await patchDeadline(supabase, user.id, identity.data.id, identity.data.version, {
      title: parsed.data.title,
      description: parsed.data.description,
      dueDate: parsed.data.dueDate,
      estimatedMinutes,
      completedMinutes,
      difficulty: parsed.data.difficulty,
      status: finishes ? "done" : undefined,
    });
    refreshApp();
    return { status: "success", code: "deadline_updated" };
  } catch (error) {
    return errorState(codeOf(error));
  }
}

export interface DeletedDeadline {
  title: string;
  description: string;
  dueDate: string;
  estimatedMinutes: number;
  completedMinutes: number;
  difficulty: Difficulty;
  status: TaskStatus;
}

export async function deleteDeadline(input: {
  id: string;
}): Promise<MutationResult<DeletedDeadline>> {
  const parsed = z.object({ id: z.uuid() }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "not_found" };

  const { user, supabase } = await context();
  try {
    const current = await getDeadline(supabase, user.id, parsed.data.id);
    await removeDeadline(supabase, user.id, parsed.data.id);
    refreshApp();
    return {
      ok: true,
      data: {
        title: current.title,
        description: current.description,
        dueDate: current.dueDate,
        estimatedMinutes: current.estimatedMinutes,
        completedMinutes: current.completedMinutes,
        difficulty: current.difficulty,
        status: current.status,
      },
    };
  } catch (error) {
    return { ok: false, code: codeOf(error) };
  }
}

const restoreSchema = z.object({
  title: z.string().trim().min(1).max(deadlineLimits.titleMaxLength),
  dueDate: z.string().refine(isIsoDate),
  estimatedMinutes: z.number().int().min(30).max(deadlineLimits.maxHours * 60).multipleOf(30),
  completedMinutes: z.number().int().min(0).multipleOf(30),
  description: z.string().max(deadlineLimits.descriptionMaxLength).default(""),
  difficulty: z.number().refine(isDifficulty).default(defaultDifficulty),
  status: z.enum(["todo", "doing", "done"]).default("todo"),
});

/** Undo for a delete: puts the deadline back as it was, progress included. */
export async function restoreDeadline(input: DeletedDeadline): Promise<MutationResult> {
  const parsed = restoreSchema.safeParse(input);
  if (!parsed.success || parsed.data.completedMinutes > parsed.data.estimatedMinutes) {
    return { ok: false, code: "invalid_input" };
  }

  const { user, supabase } = await context();
  try {
    const created = await insertDeadline(supabase, {
      ...parsed.data,
      difficulty: parsed.data.difficulty as Difficulty,
    });
    if (parsed.data.completedMinutes > 0 || parsed.data.status !== "todo") {
      await patchDeadline(supabase, user.id, created.id, created.version, {
        completedMinutes: parsed.data.completedMinutes,
        status: parsed.data.status,
      });
    }
    refreshApp();
    return { ok: true };
  } catch (error) {
    return { ok: false, code: codeOf(error) };
  }
}

const progressSchema = z.object({
  deadlineId: z.uuid(),
  deltaMinutes: z
    .number()
    .int()
    .refine((value) => value !== 0 && value % 30 === 0)
    .refine((value) => Math.abs(value) <= deadlineLimits.maxHours * 60),
});

/**
 * "Selesai dicicil": adds (or, for undo, removes) worked minutes. The total
 * is clamped between zero and the estimate. The card follows the work: the
 * first installment moves it to Doing, the last one to Done, and undoing the
 * last one moves it back. Every change is written to the progress history.
 */
export async function adjustProgress(input: {
  deadlineId: string;
  deltaMinutes: number;
}): Promise<MutationResult<{ completedMinutes: number; finished: boolean }>> {
  const parsed = progressSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  return applyProgress(parsed.data.deadlineId, parsed.data.deltaMinutes, { source: "installment" });
}

/**
 * End of a focus session: the minutes worked count as progress, and the
 * rating (1 light to 5 very heavy) teaches the planner how heavy this kind
 * of task feels to this person.
 */
export async function finishFocusSession(input: {
  deadlineId: string;
  minutes: number;
  effortRating: number | null;
}): Promise<MutationResult<{ completedMinutes: number; finished: boolean }>> {
  const parsed = focusSessionInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  return applyProgress(parsed.data.deadlineId, parsed.data.minutes, {
    source: "focus",
    effortRating: parsed.data.effortRating,
  });
}

async function applyProgress(
  deadlineId: string,
  deltaMinutes: number,
  extra: { source: "installment" | "focus"; effortRating?: number | null },
): Promise<MutationResult<{ completedMinutes: number; finished: boolean }>> {
  const { user, supabase } = await context();
  try {
    const current = await getDeadline(supabase, user.id, deadlineId);
    const completedMinutes = Math.min(
      current.estimatedMinutes,
      Math.max(0, current.completedMinutes + deltaMinutes),
    );
    const applied = completedMinutes - current.completedMinutes;
    if (applied === 0) return { ok: true, data: { completedMinutes, finished: completedMinutes >= current.estimatedMinutes } };

    const finished = completedMinutes >= current.estimatedMinutes;
    const status: TaskStatus = finished
      ? "done"
      : current.status === "done" || (current.status === "todo" && completedMinutes > 0)
        ? "doing"
        : current.status;
    await patchDeadline(supabase, user.id, current.id, current.version, {
      completedMinutes,
      status: status === current.status ? undefined : status,
    });
    await logProgress(supabase, {
      deadlineId: current.id,
      minutes: applied,
      difficulty: current.difficulty,
      loggedOn: await todayFor(supabase, user.id),
      source: extra.source,
      effortRating: extra.effortRating ?? null,
    });
    // Group streaks and optional progress cards; never blocks this save.
    await afterProgress(supabase, user.id, { source: extra.source, minutes: applied, finished });
    refreshApp();
    return { ok: true, data: { completedMinutes, finished } };
  } catch (error) {
    return { ok: false, code: codeOf(error) };
  }
}

/**
 * Moves a card to another board column.
 *
 * Marking a task Done finishes it: the hours still open count as worked,
 * are written to the progress history like a last installment and reach
 * the social side (group contribution, streak, Wrapped, Tugas Kelompok),
 * exactly as "Selesai dicicil" does. Without this the work was finished
 * but nobody's contribution showed it.
 *
 * `takeBackMinutes` is the undo of that: moving a task out of Done with the
 * minutes the finish added removes them again, so history nets to zero.
 */
export async function setTaskStatus(input: {
  deadlineId: string;
  status: TaskStatus;
  takeBackMinutes?: number;
}): Promise<MutationResult<{ previous: TaskStatus; filledMinutes: number }>> {
  const parsed = taskStatusInputSchema
    .extend({
      takeBackMinutes: z
        .number()
        .int()
        .min(0)
        .max(deadlineLimits.maxHours * 60)
        .refine((value) => value % 30 === 0)
        .optional(),
    })
    .safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };

  const { user, supabase } = await context();
  try {
    const current = await getDeadline(supabase, user.id, parsed.data.deadlineId);
    const target = parsed.data.status;
    if (current.status === target) return { ok: true, data: { previous: current.status, filledMinutes: 0 } };

    const remaining = Math.max(0, current.estimatedMinutes - current.completedMinutes);
    const filledMinutes = target === "done" ? remaining : 0;
    const takeBack =
      current.status === "done" && target !== "done"
        ? Math.min(parsed.data.takeBackMinutes ?? 0, current.completedMinutes)
        : 0;
    const delta = filledMinutes - takeBack;

    await patchDeadline(supabase, user.id, current.id, current.version, {
      status: target,
      completedMinutes: delta === 0 ? undefined : current.completedMinutes + delta,
    });
    if (delta !== 0) {
      await logProgress(supabase, {
        deadlineId: current.id,
        minutes: delta,
        difficulty: current.difficulty,
        loggedOn: await todayFor(supabase, user.id),
        source: "installment",
      });
      // Group streaks and optional progress cards; never blocks this save.
      await afterProgress(supabase, user.id, { source: "installment", minutes: delta, finished: target === "done" });
    }
    refreshApp();
    return { ok: true, data: { previous: current.status, filledMinutes } };
  } catch (error) {
    return { ok: false, code: codeOf(error) };
  }
}

// ---------------------------------------------------------------------------
// Capacity and profile
// ---------------------------------------------------------------------------

export async function saveProfile(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = profileInputSchema.safeParse({
    displayName: formData.get("displayName"),
    weeklyHours: formData.get("weeklyHours"),
    workDays: formData.getAll("workDays"),
  });
  if (!parsed.success) return errorState("invalid_input", fieldErrorsFrom(parsed.error));

  const { user, supabase } = await context();
  try {
    await updateProfile(supabase, user.id, {
      displayName: parsed.data.displayName,
      weeklyCapacityMinutes: hoursToMinutes(parsed.data.weeklyHours),
      workDays: parsed.data.workDays,
    });
    refreshApp();
    return { status: "success", code: "profile_saved" };
  } catch (error) {
    return errorState(codeOf(error));
  }
}

/** How long one focus session lasts and the break after it. */
export async function saveFocusSettings(input: {
  focusMinutes: number;
  breakMinutes: number;
}): Promise<MutationResult> {
  const parsed = focusSettingsInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };

  const { user, supabase } = await context();
  try {
    await updateProfile(supabase, user.id, parsed.data);
    refreshApp();
    return { ok: true };
  } catch (error) {
    return { ok: false, code: codeOf(error) };
  }
}

const weekCapacitySchema = z.object({
  weekStart: z.string().refine((value) => isIsoDate(value) && isoWeekday(value) === 1),
  hours: z.number().min(capacityLimits.minHours).max(capacityLimits.maxHours).nullable(),
});

/** Sets a different capacity for one week, or clears it with `hours: null`. */
export async function saveWeekCapacity(input: {
  weekStart: string;
  hours: number | null;
}): Promise<MutationResult> {
  const parsed = weekCapacitySchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };

  const { user, supabase } = await context();
  try {
    await setWeeklyOverride(
      supabase,
      user.id,
      parsed.data.weekStart,
      parsed.data.hours === null ? null : hoursToMinutes(parsed.data.hours),
    );
    refreshApp();
    return { ok: true };
  } catch (error) {
    return { ok: false, code: codeOf(error) };
  }
}

// ---------------------------------------------------------------------------
// Roadmap steps
// ---------------------------------------------------------------------------

export async function toggleStep(input: { stepId: string; done: boolean }): Promise<MutationResult> {
  const parsed = stepToggleInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };

  const { user, supabase } = await context();
  try {
    await setStepDone(supabase, user.id, parsed.data.stepId, parsed.data.done);
    refreshApp();
    return { ok: true };
  } catch (error) {
    return { ok: false, code: codeOf(error) };
  }
}

// ---------------------------------------------------------------------------
// Demo
// ---------------------------------------------------------------------------

export async function resetDemoData(input: { language: string }): Promise<MutationResult> {
  const { user, supabase } = await context();
  if (!user.isDemo) return { ok: false, code: "forbidden" };

  try {
    await seedDemoData(supabase, user.id, input.language === "en" ? "en" : "id", {
      onlyIfEmpty: false,
      account: demoKeyFor(user.email),
    });
    refreshApp();
    return { ok: true };
  } catch (error) {
    return { ok: false, code: codeOf(error) };
  }
}
