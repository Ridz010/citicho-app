"use server";

import { requireSessionUser } from "@/features/auth/server/session";
import { getPlannerSnapshot } from "@/features/planner/server/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";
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
  | { ok: true; data: Data }
  | { ok: false; code: string };

const toHours = (minutes: number) => Math.round((minutes / 60) * 2) / 2;

async function reserve(feature: AssistantFeature): Promise<string | null> {
  const user = await requireSessionUser();
  const supabase = await createSupabaseServerClient();
  const reservation = await reserveAssistantRequest(supabase, user.id, feature);
  return reservation === "ok" ? null : reservation;
}

function failure(error: unknown): { ok: false; code: string } {
  return { ok: false, code: error instanceof AssistantError ? error.code : "upstream" };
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
    const raw = await completeJson({
      ...prompt,
      schemaName: "deadline_draft",
      schema: deadlineDraftJsonSchema,
      maxTokens: 300,
    });
    const draft = normalizeDeadlineDraft(raw, {
      today: snapshot.today,
      fallbackTitle: parsed.data.text,
    });
    return draft ? { ok: true, data: draft } : { ok: false, code: "invalid_output" };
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
  const active = snapshot.deadlines.filter(
    (deadline) => deadline.completedMinutes < deadline.estimatedMinutes,
  );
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
      status: week.status,
    })),
    deadlines: active.slice(0, 12).map((deadline) => ({
      title: deadline.title,
      dueDate: deadline.dueDate,
      remainingHours: toHours(deadline.estimatedMinutes - deadline.completedMinutes),
      plannedTodayHours: toHours(
        todayPlan.find((allocation) => allocation.deadlineId === deadline.id)?.minutes ?? 0,
      ),
    })),
    unplanned: schedule.unallocated.map((item) => ({
      title: titleOf.get(item.deadlineId) ?? "",
      hours: toHours(item.minutes),
      reason: item.reason,
    })),
  };

  try {
    const raw = await completeJson({
      ...buildWeeklyBriefPrompt(facts, parsed.data.language),
      schemaName: "weekly_brief",
      schema: weeklyBriefJsonSchema,
      maxTokens: 400,
    });
    const brief = normalizeWeeklyBrief(raw);
    return brief ? { ok: true, data: brief } : { ok: false, code: "invalid_output" };
  } catch (error) {
    return failure(error);
  }
}
