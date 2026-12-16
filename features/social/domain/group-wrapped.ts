import { addDays, datesBetween, daysBetween, type IsoDate } from "@/features/planner/domain/dates";
import type { CircleStreak } from "./circle";
import type { ContributionRow, GroupMemberInfo } from "./group";
import type { WeekDistribution } from "./workload-map";

/**
 * Wrapped Bersama: a recap of a custom date range, saved as a snapshot so
 * everyone sees the same numbers later. Built only from actual progress rows
 * (group_contributions) and the group streak. Minutes of members who keep
 * their data private are left out of every total and shown as "Belum
 * dibagikan"; whether they contributed on a day is part of the streak and is
 * counted.
 */
export const wrappedMaxDays = 92;

export interface GroupWrappedData {
  version: 1;
  groupName: string;
  from: IsoDate;
  to: IsoDate;
  dayCount: number;
  generatedOn: IsoDate;
  totals: { minutes: number; focusMinutes: number; focusSessions: number; installments: number; activeDays: number };
  sharedMembers: number;
  hiddenMembers: number;
  streak: { keptDays: number; longestRun: number; repairedDays: number; current: number };
  milestones: number[];
  bestDay: { date: IsoDate; contributors: number } | null;
  /** Members who contributed, per day of the range, oldest first. */
  days: { date: IsoDate; contributors: number }[];
  members: {
    userId: string;
    name: string;
    contributedDays: number;
    minutes: number | null;
    focusSessions: number | null;
    installments: number | null;
  }[];
  workload: { comfortable: number; busy: number; overload: number; noCapacity: number; hidden: number } | null;
}

/**
 * A recap with 0 shared minutes ("0j 0m") is not made or shared: there is
 * nothing to celebrate yet. Older snapshots saved before this rule are shown
 * as empty too.
 */
export function wrappedIsEmpty(data: Pick<GroupWrappedData, "totals">): boolean {
  return data.totals.minutes <= 0;
}

export function wrappedRangeProblem(from: IsoDate, to: IsoDate, today: IsoDate): "order" | "future" | "too_long" | null {
  if (to < from) return "order";
  if (to > today) return "future";
  if (daysBetween(from, to) + 1 > wrappedMaxDays) return "too_long";
  return null;
}

export function buildGroupWrapped({
  groupName,
  from,
  to,
  today,
  members,
  contributions,
  streak,
  distribution,
}: {
  groupName: string;
  from: IsoDate;
  to: IsoDate;
  today: IsoDate;
  members: readonly GroupMemberInfo[];
  contributions: readonly ContributionRow[];
  /** Computed up to `to` with enough shown days to cover the range. */
  streak: CircleStreak | null;
  /** This week's workload distribution at the time of the snapshot. */
  distribution: WeekDistribution | null;
}): GroupWrappedData {
  const inRange = contributions.filter((row) => row.day >= from && row.day <= to);
  // The snapshot is seen by every member, so the creator's own private minutes stay out too.
  const sharing = new Set(members.filter((member) => member.workloadSharing !== "private").map((m) => m.userId));

  const totals = { minutes: 0, focusMinutes: 0, focusSessions: 0, installments: 0, activeDays: 0 };
  const perDay = new Map<IsoDate, number>();
  for (const row of inRange) {
    if (row.contributed) perDay.set(row.day, (perDay.get(row.day) ?? 0) + 1);
    if (!sharing.has(row.userId) || row.minutes === null) continue;
    totals.minutes += row.minutes;
    totals.focusMinutes += row.focusMinutes ?? 0;
    totals.focusSessions += row.focusSessions ?? 0;
    totals.installments += row.installments ?? 0;
  }
  totals.activeDays = perDay.size;

  let bestDay: GroupWrappedData["bestDay"] = null;
  for (const [date, contributors] of perDay) {
    if (!bestDay || contributors > bestDay.contributors || (contributors === bestDay.contributors && date > bestDay.date)) {
      bestDay = { date, contributors };
    }
  }

  // Runs of kept days inside the range.
  const days = (streak?.days ?? []).filter((day) => day.date >= from && day.date <= to);
  let run = 0;
  let longestRun = 0;
  for (const day of days) {
    if (day.state === "kept") run += 1;
    else if (day.state === "missed") run = 0;
    longestRun = Math.max(longestRun, run);
  }

  return {
    version: 1,
    groupName,
    from,
    to,
    dayCount: daysBetween(from, to) + 1,
    generatedOn: today,
    totals,
    sharedMembers: members.filter((member) => sharing.has(member.userId)).length,
    hiddenMembers: members.filter((member) => !sharing.has(member.userId)).length,
    streak: {
      keptDays: days.filter((day) => day.state === "kept").length,
      longestRun,
      repairedDays: days.filter((day) => day.state === "repaired").length,
      current: to === today ? (streak?.current ?? 0) : run,
    },
    milestones: (streak?.milestoneDays ?? []).filter((item) => item.date >= from && item.date <= to).map((item) => item.days),
    bestDay,
    days: datesBetween(from, addDays(to, 1)).map((date) => ({ date, contributors: perDay.get(date) ?? 0 })),
    members: members.map((member) => {
      const rows = inRange.filter((row) => row.userId === member.userId);
      const shared = sharing.has(member.userId);
      const sum = (pick: (row: ContributionRow) => number | null) => rows.reduce((total, row) => total + (pick(row) ?? 0), 0);
      return {
        userId: member.userId,
        name: member.displayName,
        contributedDays: rows.filter((row) => row.contributed).length,
        minutes: shared ? sum((row) => row.minutes) : null,
        focusSessions: shared ? sum((row) => row.focusSessions) : null,
        installments: shared ? sum((row) => row.installments) : null,
      };
    }),
    workload: distribution
      ? {
          comfortable: distribution.comfortable.length,
          busy: distribution.busy.length,
          overload: distribution.overload.length,
          noCapacity: distribution.noCapacity.length,
          hidden: distribution.hidden.length,
        }
      : null,
  };
}
