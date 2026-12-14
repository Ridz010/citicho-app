import "server-only";
import { cache } from "react";
import { addDays, startOfWeek, todayIn, type IsoDate, type IsoWeekday } from "@/features/planner/domain/dates";
import { runWorkloadEngine } from "@/features/planner/domain/engine";
import type { PlannerDeadline } from "@/features/planner/domain/schedule";
import { defaultDifficulty, isDifficulty, isTaskStatus } from "@/features/planner/domain/tasks";
import { getPlannerSnapshot } from "@/features/planner/server/queries";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { SharingLevel } from "../domain/group";
import {
  groupDistribution,
  groupInsights,
  hiddenWorkload,
  shareWorkload,
  type GroupInsight,
  type MemberWorkload,
  type WeekDistribution,
} from "../domain/workload-map";
import { getGroupSnapshot, historyDays, type Loaded } from "./queries";

/**
 * Peta Beban for a group. Each member's numbers come from the same Workload
 * Engine their own pages use, run on their own data; the group view only
 * puts those results side by side.
 *
 * The caller's membership is checked first with their own session
 * (getGroupSnapshot goes through RLS). Only then are the workload inputs of
 * members who chose to share read with the service-role client: due dates,
 * estimates, difficulty, free time and past minutes, never titles or notes.
 * Only the summary their sharing level allows leaves this file.
 */

export interface MemberWorkloadEntry extends MemberWorkload {
  name: string;
  isMe: boolean;
  /** Shared, but the server could not read it (e.g. the service key is missing). */
  unavailable: boolean;
}

export interface GroupWorkload {
  today: IsoDate;
  members: MemberWorkloadEntry[];
  distribution: WeekDistribution[];
  insights: GroupInsight[];
  /** The caller's own full map, whatever they share with the group. */
  mine: MemberWorkload;
  mySharing: SharingLevel;
}

type Admin = ReturnType<typeof createSupabaseAdminClient>;

async function readMemberInputs(admin: Admin, userId: string) {
  const profile = await admin
    .from("profiles")
    .select("work_days, weekly_capacity_minutes, time_zone")
    .eq("id", userId)
    .single();
  if (profile.error) throw profile.error;
  const today = todayIn(profile.data.time_zone);
  const [deadlines, overrides, progress] = await Promise.all([
    admin
      .from("deadlines")
      .select("id, due_date, estimated_minutes, completed_minutes, difficulty, status")
      .eq("owner_id", userId),
    admin
      .from("weekly_capacities")
      .select("week_start, capacity_minutes")
      .eq("owner_id", userId)
      .gte("week_start", startOfWeek(today)),
    admin
      .from("progress_logs")
      .select("minutes, difficulty, effort_rating, logged_on")
      .eq("owner_id", userId)
      .gte("logged_on", addDays(today, -historyDays))
      .limit(2000),
  ]);
  for (const result of [deadlines, overrides, progress]) if (result.error) throw result.error;

  return runWorkloadEngine({
    today,
    workDays: (profile.data.work_days ?? []).filter((day): day is IsoWeekday => day >= 1 && day <= 7),
    weeklyCapacityMinutes: profile.data.weekly_capacity_minutes,
    weeklyOverrides: Object.fromEntries((overrides.data ?? []).map((row) => [row.week_start, row.capacity_minutes])),
    // Titles stay behind: the engine does not need them.
    deadlines: (deadlines.data ?? []).map(
      (row): PlannerDeadline => ({
        id: row.id,
        title: "",
        dueDate: row.due_date,
        estimatedMinutes: row.estimated_minutes,
        completedMinutes: row.completed_minutes,
        difficulty: isDifficulty(row.difficulty) ? row.difficulty : defaultDifficulty,
        status: isTaskStatus(row.status) ? row.status : "todo",
      }),
    ),
    progress: (progress.data ?? []).map((row) => ({
      minutes: row.minutes,
      difficulty: isDifficulty(row.difficulty) ? row.difficulty : defaultDifficulty,
      effortRating: row.effort_rating,
      loggedOn: row.logged_on,
    })),
  }).schedule;
}

export const getGroupWorkload = cache(async (groupId: string): Promise<Loaded<GroupWorkload>> => {
  const snapshot = await getGroupSnapshot(groupId);
  if (snapshot.status !== "ok") return snapshot;
  const { members, today, me } = snapshot.data;
  const planner = await getPlannerSnapshot();

  let admin: Admin | null = null;
  try {
    if (members.some((member) => !member.isMe && member.workloadSharing !== "private")) {
      admin = createSupabaseAdminClient();
    }
  } catch {
    admin = null;
  }

  const entries = await Promise.all(
    members.map(async (member): Promise<MemberWorkloadEntry> => {
      const base = { name: member.displayName, isMe: member.isMe, unavailable: false };
      if (member.workloadSharing === "private") return { ...hiddenWorkload(member.userId, "private"), ...base };
      if (member.isMe) return { ...shareWorkload(member.userId, member.workloadSharing, planner.schedule), ...base };
      if (!admin) return { ...hiddenWorkload(member.userId, member.workloadSharing), ...base, unavailable: true };
      try {
        const schedule = await readMemberInputs(admin, member.userId);
        return { ...shareWorkload(member.userId, member.workloadSharing, schedule), ...base };
      } catch {
        return { ...hiddenWorkload(member.userId, member.workloadSharing), ...base, unavailable: true };
      }
    }),
  );

  const distribution = groupDistribution(entries, today);
  return {
    status: "ok",
    data: {
      today,
      members: entries,
      distribution,
      insights: groupInsights(distribution, entries.length),
      mine: shareWorkload(me.userId, "detailed", planner.schedule),
      mySharing: me.workloadSharing,
    },
  };
});
