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
  capacityLimits,
  deadlineInputSchema,
  deadlineLimits,
  dueDateProblem,
  hoursToMinutes,
  profileInputSchema,
} from "./domain/validation";
import { seedDemoData } from "./server/demo";
import {
  RepositoryError,
  deleteDeadline as removeDeadline,
  getDeadline,
  getProfile,
  insertDeadline,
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
      dueDate: parsed.data.dueDate,
      estimatedMinutes: hoursToMinutes(parsed.data.estimatedHours),
    });
    refreshApp();
    return { status: "success", code: "deadline_created" };
  } catch (error) {
    return errorState(codeOf(error));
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
    await patchDeadline(supabase, user.id, identity.data.id, identity.data.version, {
      title: parsed.data.title,
      dueDate: parsed.data.dueDate,
      estimatedMinutes,
      // Lowering the estimate below the work already done finishes the task.
      completedMinutes: Math.min(current.completedMinutes, estimatedMinutes),
    });
    refreshApp();
    return { status: "success", code: "deadline_updated" };
  } catch (error) {
    return errorState(codeOf(error));
  }
}

export interface DeletedDeadline {
  title: string;
  dueDate: string;
  estimatedMinutes: number;
  completedMinutes: number;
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
        dueDate: current.dueDate,
        estimatedMinutes: current.estimatedMinutes,
        completedMinutes: current.completedMinutes,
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
});

/** Undo for a delete: puts the deadline back as it was, progress included. */
export async function restoreDeadline(input: DeletedDeadline): Promise<MutationResult> {
  const parsed = restoreSchema.safeParse(input);
  if (!parsed.success || parsed.data.completedMinutes > parsed.data.estimatedMinutes) {
    return { ok: false, code: "invalid_input" };
  }

  const { user, supabase } = await context();
  try {
    const created = await insertDeadline(supabase, parsed.data);
    if (parsed.data.completedMinutes > 0) {
      await patchDeadline(supabase, user.id, created.id, created.version, {
        completedMinutes: parsed.data.completedMinutes,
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
 * is clamped between zero and the estimate.
 */
export async function adjustProgress(input: {
  deadlineId: string;
  deltaMinutes: number;
}): Promise<MutationResult<{ completedMinutes: number; finished: boolean }>> {
  const parsed = progressSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };

  const { user, supabase } = await context();
  try {
    const current = await getDeadline(supabase, user.id, parsed.data.deadlineId);
    const completedMinutes = Math.min(
      current.estimatedMinutes,
      Math.max(0, current.completedMinutes + parsed.data.deltaMinutes),
    );
    await patchDeadline(supabase, user.id, current.id, current.version, { completedMinutes });
    refreshApp();
    return {
      ok: true,
      data: { completedMinutes, finished: completedMinutes >= current.estimatedMinutes },
    };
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
// Demo
// ---------------------------------------------------------------------------

export async function resetDemoData(input: { language: string }): Promise<MutationResult> {
  const { user, supabase } = await context();
  if (!user.isDemo) return { ok: false, code: "forbidden" };

  try {
    await seedDemoData(supabase, user.id, input.language === "en" ? "en" : "id", {
      onlyIfEmpty: false,
    });
    refreshApp();
    return { ok: true };
  } catch (error) {
    return { ok: false, code: codeOf(error) };
  }
}
