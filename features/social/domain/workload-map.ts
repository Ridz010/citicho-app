import { addDays, startOfWeek, type IsoDate } from "@/features/planner/domain/dates";
import type { Schedule } from "@/features/planner/domain/schedule";
import { scoreStatus } from "@/features/planner/domain/tasks";
import type { WorkloadStatus } from "@/lib/workload";
import type { SharingLevel } from "./group";

/**
 * Peta Beban: what a member's workload looks like to the group. Every number
 * comes from the Workload Engine (features/planner/domain/engine.ts) run on
 * that member's own tasks and free time; this file only decides how much of
 * the result each sharing level shows, and summarises the group without
 * replacing anyone's personal score.
 *
 * - private: nothing ("Belum dibagikan").
 * - basic: today's and each week's Skor Beban and status.
 * - detailed: also the daily map for four weeks, hours planned against free
 *   time, and work that did not fit (overflow). Never task names or notes.
 */

export const projectionWeeks = 4;
export const mapDays = 28;

export interface SharedWeek {
  weekStart: IsoDate;
  score: number | null;
  status: WorkloadStatus | null;
  /** Detailed only. */
  loadMinutes?: number;
  capacityMinutes?: number | null;
}

export interface SharedDay {
  date: IsoDate;
  score: number | null;
  status: WorkloadStatus | null;
  isWorkDay: boolean;
  scheduledMinutes: number;
  capacityMinutes: number;
}

export interface MemberWorkload {
  userId: string;
  level: SharingLevel;
  /** False for private members and members whose data could not be read. */
  shared: boolean;
  today: { score: number | null; status: WorkloadStatus | null } | null;
  weeks: SharedWeek[];
  /** Detailed only. */
  days: SharedDay[] | null;
  overflowMinutes: number | null;
}

/** The four week starts the projection covers, from this week. */
export function projectionWeekStarts(today: IsoDate): IsoDate[] {
  const first = startOfWeek(today);
  return Array.from({ length: projectionWeeks }, (_, index) => addDays(first, index * 7));
}

export function hiddenWorkload(userId: string, level: SharingLevel): MemberWorkload {
  return { userId, level, shared: false, today: null, weeks: [], days: null, overflowMinutes: null };
}

export function shareWorkload(userId: string, level: SharingLevel, schedule: Schedule): MemberWorkload {
  if (level === "private") return hiddenWorkload(userId, level);
  const dayStatus = (score: number | null) => (score === null ? null : scoreStatus(score));
  const todayDay = schedule.days.find((day) => day.date === schedule.today);
  const detailed = level === "detailed";
  const weekByStart = new Map(schedule.weeks.map((week) => [week.weekStart, week]));

  return {
    userId,
    level,
    shared: true,
    today: todayDay ? { score: todayDay.score, status: dayStatus(todayDay.score) } : null,
    weeks: projectionWeekStarts(schedule.today).map((weekStart) => {
      const week = weekByStart.get(weekStart);
      const base = { weekStart, score: week?.score ?? null, status: week?.status ?? null };
      return detailed ? { ...base, loadMinutes: week?.loadMinutes ?? 0, capacityMinutes: week?.capacityMinutes ?? null } : base;
    }),
    days: detailed
      ? schedule.days.slice(0, mapDays).map((day) => ({
          date: day.date,
          score: day.score,
          status: dayStatus(day.score),
          isWorkDay: day.isWorkDay,
          scheduledMinutes: day.scheduledMinutes,
          capacityMinutes: day.capacityMinutes,
        }))
      : null,
    overflowMinutes: detailed ? schedule.unallocated.reduce((sum, item) => sum + item.minutes, 0) : null,
  };
}

export interface WeekDistribution {
  weekStart: IsoDate;
  comfortable: string[];
  busy: string[];
  overload: string[];
  /** Shared, but without free time set, so no score. */
  noCapacity: string[];
  /** Private members ("Belum dibagikan"). */
  hidden: string[];
  /** Middle score of the shared members; shown next to the counts, never alone. */
  median: number | null;
}

export type GroupInsight =
  | { kind: "overload"; weekStart: IsoDate; userIds: string[] }
  | { kind: "uneven"; weekStart: IsoDate }
  | { kind: "all_comfortable" }
  | { kind: "hidden"; count: number }
  | { kind: "no_capacity"; userIds: string[] }
  | { kind: "nothing_shared" };

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
}

/**
 * The group view: per week, who is Lega, Padat, Overload, without free time,
 * or not shared. Members are listed by name in each bucket, so an overloaded
 * member is never averaged away.
 */
export function groupDistribution(members: readonly MemberWorkload[], today: IsoDate): WeekDistribution[] {
  return projectionWeekStarts(today).map((weekStart) => {
    const row: WeekDistribution = { weekStart, comfortable: [], busy: [], overload: [], noCapacity: [], hidden: [], median: null };
    const scores: number[] = [];
    for (const member of members) {
      if (!member.shared) {
        row.hidden.push(member.userId);
        continue;
      }
      const week = member.weeks.find((item) => item.weekStart === weekStart);
      if (!week || week.status === null || week.score === null) {
        row.noCapacity.push(member.userId);
        continue;
      }
      row[week.status].push(member.userId);
      scores.push(week.score);
    }
    row.median = median(scores);
    return row;
  });
}

export function groupInsights(distribution: readonly WeekDistribution[], memberCount: number): GroupInsight[] {
  const insights: GroupInsight[] = [];
  const hidden = distribution[0]?.hidden.length ?? 0;
  if (hidden === memberCount) return [{ kind: "nothing_shared" }];

  for (const week of distribution) {
    if (week.overload.length) insights.push({ kind: "overload", weekStart: week.weekStart, userIds: week.overload });
  }
  const uneven = distribution.find((week) => week.overload.length && week.comfortable.length);
  if (uneven) insights.push({ kind: "uneven", weekStart: uneven.weekStart });
  const noCapacity = distribution[0]?.noCapacity ?? [];
  if (noCapacity.length) insights.push({ kind: "no_capacity", userIds: noCapacity });
  if (
    !insights.length &&
    distribution.every((week) => week.busy.length === 0 && week.overload.length === 0 && week.comfortable.length > 0)
  ) {
    insights.push({ kind: "all_comfortable" });
  }
  if (hidden) insights.push({ kind: "hidden", count: hidden });
  return insights;
}
