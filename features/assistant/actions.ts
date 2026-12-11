"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSessionUser } from "@/features/auth/server/session";
import { daysBetween } from "@/features/planner/domain/dates";
import { fitStepMinutes, nextStep } from "@/features/planner/domain/roadmap";
import { slotMinutes } from "@/features/planner/domain/schedule";
import { isFinished, taskPriority } from "@/features/planner/domain/tasks";
import type { PlannerSnapshot } from "@/features/planner/server/queries";
import { getPlannerSnapshot } from "@/features/planner/server/queries";
import { RepositoryError, replaceSteps } from "@/features/planner/server/repository";
import { routes } from "@/lib/routes";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  buildConsultPrompt,
  consultJsonSchema,
  consultLimits,
  consultRequestSchema,
  normalizeConsultReply,
  type ConsultFacts,
} from "./consult";
import {
  buildManyDraftsPrompt,
  manyDraftsRequestSchema,
  normalizeTaskDrafts,
  taskDraftsJsonSchema,
  type TaskDraft,
} from "./drafts";
import { buildRoadmapPrompt, normalizeRoadmap, roadmapJsonSchema } from "./roadmap";
import { readAssignmentFile, readAssignmentText } from "./server/file-text";
import { appendExchange, clearMessages, listMessages } from "./server/messages";
import {
  assistantFeature,
  buildParseDeadlinePrompt,
  buildWeeklyBriefPrompt,
  deadlineDraftJsonSchema,
  normalizeDeadlineDraft,
  normalizeWeeklyBrief,
  parseDeadlineRequestSchema,
  weeklyBriefJsonSchema,
  weeklyBriefRequestSchema,
  type AssistantFeature,
  type DeadlineDraft,
  type PlanFacts,
  type WeeklyBrief,
} from "./domain";
import { AssistantError, completeJson } from "./server/openrouter";
import { reserveAssistantRequest } from "./server/usage";

export type AssistantResult<Data> =
  | { ok: true; data: Data; model: string }
  | { ok: false; code: string };

const toHours = (minutes: number) => Math.round((minutes / 60) * 2) / 2;

async function reserve(feature: AssistantFeature): Promise<string | null> {
  const user = await requireSessionUser();
  const supabase = await createSupabaseServerClient();
  const reservation = await reserveAssistantRequest(supabase, user.id, feature);
  return reservation === "ok" ? null : reservation;
}

function failure(error: unknown): { ok: false; code: string } {
  const code = error instanceof AssistantError ? error.code : "upstream";
  console.error(`[assistant] ${code}`, error instanceof Error ? (error.cause ?? error) : error);
  return { ok: false, code };
}

export async function draftDeadlineFromText(input: {
  text: string;
  language: string;
}): Promise<AssistantResult<DeadlineDraft>> {
  const parsed = parseDeadlineRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, code: parsed.error.issues[0]?.message ?? "invalid_input" };
  }

  const snapshot = await getPlannerSnapshot();
  const blocked = await reserve(assistantFeature.parseDeadline);
  if (blocked) return { ok: false, code: blocked };

  try {
    const prompt = buildParseDeadlinePrompt({
      text: parsed.data.text,
      today: snapshot.today,
      timeZone: snapshot.profile.timeZone,
      language: parsed.data.language,
    });
    const { data: raw, model } = await completeJson({
      ...prompt,
      schemaName: "deadline_draft",
      schema: deadlineDraftJsonSchema,
      maxTokens: 500,
    });
    const draft = normalizeDeadlineDraft(raw, {
      today: snapshot.today,
      fallbackTitle: parsed.data.text,
    });
    if (!draft) throw new AssistantError("invalid_output", "draft did not match the schema");
    return { ok: true, data: draft, model };
  } catch (error) {
    return failure(error);
  }
}

export async function requestWeeklyBrief(input: {
  language: string;
}): Promise<AssistantResult<WeeklyBrief>> {
  const parsed = weeklyBriefRequestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };

  const snapshot = await getPlannerSnapshot();
  const active = snapshot.deadlines.filter((deadline) => !isFinished(deadline));
  if (active.length === 0) return { ok: false, code: "nothing_to_review" };

  const blocked = await reserve(assistantFeature.weeklyBrief);
  if (blocked) return { ok: false, code: blocked };

  const { schedule } = snapshot;
  const todayPlan = schedule.days[0]?.allocations ?? [];
  const titleOf = new Map(active.map((deadline) => [deadline.id, deadline.title]));
  const facts: PlanFacts = {
    today: snapshot.today,
    weeks: schedule.weeks.slice(0, 4).map((week) => ({
      weekStart: week.weekStart,
      loadHours: toHours(week.loadMinutes),
      capacityHours: week.capacityMinutes === null ? null : toHours(week.capacityMinutes),
      workloadScore: week.score,
      status: week.status,
    })),
    deadlines: active.slice(0, 12).map((deadline) => ({
      title: deadline.title,
      dueDate: deadline.dueDate,
      remainingHours: toHours(deadline.estimatedMinutes - deadline.completedMinutes),
      plannedTodayHours: toHours(
        todayPlan.find((allocation) => allocation.deadlineId === deadline.id)?.minutes ?? 0,
      ),
      difficulty: deadline.difficulty,
      priority: taskPriority(deadline, snapshot.today).level,
      column: deadline.status,
    })),
    unplanned: schedule.unallocated.map((item) => ({
      title: titleOf.get(item.deadlineId) ?? "",
      hours: toHours(item.minutes),
      reason: item.reason,
    })),
  };

  try {
    const { data: raw, model } = await completeJson({
      ...buildWeeklyBriefPrompt(facts, parsed.data.language),
      schemaName: "weekly_brief",
      schema: weeklyBriefJsonSchema,
      maxTokens: 600,
    });
    const brief = normalizeWeeklyBrief(raw);
    if (!brief) throw new AssistantError("invalid_output", "brief did not match the schema");
    return { ok: true, data: brief, model };
  } catch (error) {
    return failure(error);
  }
}

// ---------------------------------------------------------------------------
// Several tasks, from text or from a file
// ---------------------------------------------------------------------------

async function draftMany(
  snapshot: PlannerSnapshot,
  user: Parameters<typeof completeJson>[0]["user"],
  language: "id" | "en",
  source: "text" | "file",
): Promise<AssistantResult<TaskDraft[]>> {
  try {
    const { data: raw, model } = await completeJson({
      system: buildManyDraftsPrompt({
        today: snapshot.today,
        timeZone: snapshot.profile.timeZone,
        language,
        source,
      }),
      user,
      schemaName: "task_drafts",
      schema: taskDraftsJsonSchema,
      maxTokens: 1800,
    });
    const drafts = normalizeTaskDrafts(raw, { today: snapshot.today });
    if (!drafts) throw new AssistantError("invalid_output", "no task found in the reply");
    return { ok: true, data: drafts, model };
  } catch (error) {
    return failure(error);
  }
}

/** "Tugas A Jumat, tugas B minggu depan": one draft per task, each with its own due date. */
export async function draftTasksFromText(input: {
  text: string;
  language: string;
}): Promise<AssistantResult<TaskDraft[]>> {
  const parsed = manyDraftsRequestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: parsed.error.issues[0]?.message ?? "invalid_input" };

  const snapshot = await getPlannerSnapshot();
  const blocked = await reserve(assistantFeature.parseMany);
  if (blocked) return { ok: false, code: blocked };
  return draftMany(snapshot, parsed.data.text, parsed.data.language, "text");
}

/**
 * Reads an assignment file (PDF, Word, text or a photo) and proposes the
 * tasks in it with a difficulty and the reason for it. The file is read in
 * memory and discarded; only the drafts come back.
 */
export async function analyzeTaskFile(formData: FormData): Promise<AssistantResult<TaskDraft[]>> {
  const language = formData.get("language") === "en" ? "en" : "id";
  const file = await readAssignmentFile(formData.get("file"));
  if (!file.ok) return { ok: false, code: file.code };

  const snapshot = await getPlannerSnapshot();
  const blocked = await reserve(assistantFeature.analyzeFile);
  if (blocked) return { ok: false, code: blocked };
  return draftMany(snapshot, file.content, language, "file");
}

/**
 * The text of a PDF, Word or text file without asking the model, for the
 * offline reader in the browser. It uses no assistant quota, so it keeps
 * working when the quota or the model is gone. Photos return "needs_ocr":
 * the browser reads them with OCR instead.
 */
export async function extractTaskFileText(formData: FormData): Promise<{ ok: true; text: string } | { ok: false; code: string }> {
  await requireSessionUser();
  return readAssignmentText(formData.get("file"));
}

// ---------------------------------------------------------------------------
// Roadmap for one task
// ---------------------------------------------------------------------------

/**
 * Splits a task into steps, sizes them to the hours still left and saves
 * them, replacing any earlier roadmap. The dates come from the schedule
 * when the page reloads, so they always match the plan.
 */
export async function generateRoadmap(input: {
  deadlineId: string;
  language: string;
}): Promise<AssistantResult<{ steps: number }>> {
  const parsed = z
    .object({ deadlineId: z.uuid(), language: z.enum(["id", "en"]) })
    .safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };

  const snapshot = await getPlannerSnapshot();
  const task = snapshot.deadlines.find((deadline) => deadline.id === parsed.data.deadlineId);
  if (!task) return { ok: false, code: "not_found" };
  if (isFinished(task)) return { ok: false, code: "task_finished" };

  const blocked = await reserve(assistantFeature.roadmap);
  if (blocked) return { ok: false, code: blocked };

  const remaining =
    Math.ceil((task.estimatedMinutes - task.completedMinutes) / slotMinutes) * slotMinutes;
  try {
    const { data: raw, model } = await completeJson({
      ...buildRoadmapPrompt(
        {
          title: task.title,
          description: task.description,
          difficulty: task.difficulty,
          estimatedHours: toHours(remaining),
          daysLeft: Math.max(0, daysBetween(snapshot.today, task.dueDate)),
        },
        parsed.data.language,
      ),
      schemaName: "roadmap",
      schema: roadmapJsonSchema,
      maxTokens: 800,
    });
    const proposed = normalizeRoadmap(raw);
    if (!proposed) throw new AssistantError("invalid_output", "roadmap did not match the schema");

    // Too little time left for every step to get a slot: keep the first ones.
    const steps = proposed.slice(0, Math.max(2, remaining / slotMinutes));
    const minutes = fitStepMinutes(
      steps.map((step) => step.minutes),
      Math.max(remaining, steps.length * slotMinutes),
    );
    const user = await requireSessionUser();
    const supabase = await createSupabaseServerClient();
    await replaceSteps(
      supabase,
      user.id,
      task.id,
      steps.map((step, index) => ({ title: step.title, estimatedMinutes: minutes[index] })),
    );
    revalidatePath(routes.dashboard, "layout");
    return { ok: true, data: { steps: steps.length }, model };
  } catch (error) {
    if (error instanceof RepositoryError) return { ok: false, code: "save_failed" };
    return failure(error);
  }
}

// ---------------------------------------------------------------------------
// Consultation
// ---------------------------------------------------------------------------

const weekdayNames = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function consultFacts(snapshot: PlannerSnapshot): ConsultFacts {
  const { habits, profile } = snapshot;
  return {
    today: snapshot.today,
    weeklyFreeHours:
      profile.weeklyCapacityMinutes === null ? null : toHours(profile.weeklyCapacityMinutes),
    focusMinutes: profile.focusMinutes,
    breakMinutes: profile.breakMinutes,
    weeks: snapshot.schedule.weeks.slice(0, 3).map((week) => ({
      weekStart: week.weekStart,
      workloadScore: week.score,
      status: week.status,
    })),
    tasks: snapshot.deadlines
      .filter((deadline) => !isFinished(deadline))
      .slice(0, 12)
      .map((deadline) => ({
        title: deadline.title,
        dueDate: deadline.dueDate,
        remainingHours: toHours(deadline.estimatedMinutes - deadline.completedMinutes),
        difficulty: deadline.difficulty,
        priority: taskPriority(deadline, snapshot.today).level,
        column: deadline.status,
        nextStep: nextStep(snapshot.steps[deadline.id] ?? [])?.title ?? null,
      })),
    habits: {
      ratedSessions: habits.ratedSessions,
      feltEffortByDifficulty: Object.fromEntries(
        Object.entries(habits.feltByDifficulty).map(([level, felt]) => [level, Math.round(felt * 10) / 10]),
      ),
      busiestWeekdays: habits.busiestWeekdays.map((day) => weekdayNames[day]),
      hoursLastSevenDays: toHours(habits.lastWeekMinutes),
      hoursSevenDaysBefore: toHours(habits.weekBeforeMinutes),
      feltEffortLastSevenDays: habits.lastWeekEffort,
      feltEffortSevenDaysBefore: habits.weekBeforeEffort,
    },
    alerts: snapshot.alerts.map((alert) => alert.kind),
  };
}

export async function sendConsultMessage(input: {
  message: string;
  language: string;
}): Promise<AssistantResult<{ reply: string }>> {
  const parsed = consultRequestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: parsed.error.issues[0]?.message ?? "invalid_input" };

  const snapshot = await getPlannerSnapshot();
  const user = await requireSessionUser();
  const supabase = await createSupabaseServerClient();
  const blocked = await reserve(assistantFeature.consult);
  if (blocked) return { ok: false, code: blocked };

  try {
    const history = await listMessages(supabase, user.id, consultLimits.historyMessages).catch(() => []);
    const { data: raw, model } = await completeJson({
      system: buildConsultPrompt(consultFacts(snapshot), parsed.data.language),
      history: history.map((message) => ({ role: message.role, content: message.content })),
      user: parsed.data.message,
      schemaName: "consult_reply",
      schema: consultJsonSchema,
      maxTokens: 700,
    });
    const reply = normalizeConsultReply(raw);
    if (!reply) throw new AssistantError("invalid_output", "reply did not match the schema");
    await appendExchange(supabase, parsed.data.message, reply).catch((error) => {
      // The answer is still shown; it just will not be there after a reload.
      console.error("[assistant] consult_not_saved", error);
    });
    revalidatePath(routes.assistant);
    return { ok: true, data: { reply }, model };
  } catch (error) {
    return failure(error);
  }
}

export async function clearConsultation(): Promise<{ ok: boolean }> {
  const user = await requireSessionUser();
  const supabase = await createSupabaseServerClient();
  try {
    await clearMessages(supabase, user.id);
    revalidatePath(routes.assistant);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
