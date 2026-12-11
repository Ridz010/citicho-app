import "server-only";
import { cache } from "react";
import { requireSessionUser } from "@/features/auth/server/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { addDays, startOfWeek, todayIn, type IsoDate } from "../domain/dates";
import { dateSteps, type DatedStep } from "../domain/roadmap";
import { buildSchedule, type Schedule } from "../domain/schedule";
import type { StatsEntry } from "../domain/stats";
import { computeStreak, type Streak } from "../domain/streak";
import {
  personalWeights,
  summarizeHabits,
  wellbeingAlerts,
  type Habits,
  type WellbeingAlert,
} from "../domain/wellbeing";
import {
  getProfile,
  listDeadlines,
  listProgress,
  listSteps,
  listWeeklyOverrides,
  type PlannerProfile,
  type StoredDeadline,
} from "./repository";

/** How far back progress is read: enough for eight weeks of statistics. */
const historyDays = 8 * 7;

/**
 * Everything a planner page needs, read once per request. Plain data only,
 * so it can be handed straight to Client Components.
 */
export interface PlannerSnapshot {
  account: { email: string; isDemo: boolean };
  profile: PlannerProfile;
  today: IsoDate;
  deadlines: StoredDeadline[];
  weeklyOverrides: Record<IsoDate, number>;
  schedule: Schedule;
  /** Roadmap steps per task id, each dated from the schedule. */
  steps: Record<string, DatedStep[]>;
  habits: Habits;
  alerts: WellbeingAlert[];
  progress: StatsEntry[];
  streak: Streak;
}

export const getPlannerSnapshot = cache(async (): Promise<PlannerSnapshot> => {
  const user = await requireSessionUser();
  const supabase = await createSupabaseServerClient();
  const fallbackName = user.email.split("@")[0] || "CitiCho";

  const profile = await getProfile(supabase, user.id, fallbackName);
  const today = todayIn(profile.timeZone);
  const [deadlines, weeklyOverrides, storedSteps, progress] = await Promise.all([
    listDeadlines(supabase, user.id),
    listWeeklyOverrides(supabase, user.id, startOfWeek(today)),
    listSteps(supabase, user.id),
    listProgress(supabase, user.id, addDays(today, -historyDays)),
  ]);

  // The schedule weighs difficulty by how heavy past sessions really felt.
  const habits = summarizeHabits(progress, today);
  const schedule = buildSchedule({
    today,
    deadlines,
    settings: {
      workDays: profile.workDays,
      defaultWeeklyMinutes: profile.weeklyCapacityMinutes,
      weeklyOverrides,
      difficultyWeights: personalWeights(habits),
    },
  });

  const steps: Record<string, DatedStep[]> = {};
  for (const [deadlineId, list] of Object.entries(storedSteps)) {
    const plannedDays = schedule.days.flatMap((day) =>
      day.allocations
        .filter((allocation) => allocation.deadlineId === deadlineId)
        .map((allocation) => ({ date: day.date, minutes: allocation.minutes })),
    );
    steps[deadlineId] = dateSteps(list, plannedDays);
  }

  const alerts = wellbeingAlerts({
    today,
    days: schedule.days,
    weeks: schedule.weeks,
    workDays: profile.workDays,
    unplannedMinutes: schedule.unallocated.reduce((sum, item) => sum + item.minutes, 0),
    habits,
  });

  return {
    account: { email: user.email, isDemo: user.isDemo },
    profile,
    today,
    deadlines,
    weeklyOverrides,
    schedule,
    steps,
    habits,
    alerts,
    progress,
    streak: computeStreak({ entries: progress, today, workDays: profile.workDays, historyDays }),
  };
});
