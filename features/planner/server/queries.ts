import "server-only";
import { cache } from "react";
import { requireSessionUser } from "@/features/auth/server/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { startOfWeek, todayIn, type IsoDate } from "../domain/dates";
import { buildSchedule, type Schedule } from "../domain/schedule";
import {
  getProfile,
  listDeadlines,
  listWeeklyOverrides,
  type PlannerProfile,
  type StoredDeadline,
} from "./repository";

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
}

export const getPlannerSnapshot = cache(async (): Promise<PlannerSnapshot> => {
  const user = await requireSessionUser();
  const supabase = await createSupabaseServerClient();
  const fallbackName = user.email.split("@")[0] || "CitiCho";

  const profile = await getProfile(supabase, user.id, fallbackName);
  const today = todayIn(profile.timeZone);
  const [deadlines, weeklyOverrides] = await Promise.all([
    listDeadlines(supabase, user.id),
    listWeeklyOverrides(supabase, user.id, startOfWeek(today)),
  ]);

  const schedule = buildSchedule({
    today,
    deadlines,
    settings: {
      workDays: profile.workDays,
      defaultWeeklyMinutes: profile.weeklyCapacityMinutes,
      weeklyOverrides,
    },
  });

  return {
    account: { email: user.email, isDemo: user.isDemo },
    profile,
    today,
    deadlines,
    weeklyOverrides,
    schedule,
  };
});
