import { addDays, datesBetween, isoWeekday, type IsoDate, type IsoWeekday } from "@/features/planner/domain/dates";
import { minutesByDate, streakMilestones, type DayEntry } from "@/features/planner/domain/streak";

export type MemberDayState = "active" | "rest" | "missed" | "pending" | "away";

export interface MemberDay {
  state: MemberDayState;
  minutes: number;
}

/**
 * Social Streak rules. Pure, so the server, the page and the tests agree.
 *
 * Daily contribution: a member contributes on a day when that day's net
 * installment and focus minutes reach one cell (30 minutes). Undoing an
 * installment takes the contribution back.
 *
 * A shared day is:
 * - kept: every member who had joined either contributed or had a day off,
 *   and at least one member contributed;
 * - rest: nobody had to work (all days off), so the streak pauses;
 * - missed: at least one member missed a work day. The streak starts over,
 *   unless the circle bridges that day with a saved "penyelamat streak";
 * - pending: today, while the day is still open.
 *
 * Days before the circle started, or before a member joined, never count
 * against anyone. The personal streak is computed separately and untouched.
 */

export const contributionMinutes = 30;
/** Every circle starts with one penyelamat and earns one per 7 kept days. */
export const repairEveryKeptDays = 7;
export const repairStartBalance = 1;
export const repairMaxBalance = 2;
/** A missed day can be bridged until the end of the day after it. */
export const repairWindowDays = 2;
/** Matches the database: a group holds at most 12 members, a person joins at most 10 groups. */
export const maxGroupMembers = 12;
export const maxGroups = 10;

export type GroupDayState = "kept" | "rest" | "missed" | "repaired" | "pending";
export type CircleStatus = "kept" | "at_risk" | "resting" | "broken" | "starting";

export interface CircleMemberInput {
  id: string;
  /** First day this member counts. */
  joinedOn: IsoDate;
  /** The member's own day. Only called for dates on or after `joinedOn`. */
  day: (date: IsoDate) => MemberDay;
}

export interface GroupDay {
  date: IsoDate;
  state: GroupDayState;
  members: Record<string, MemberDayState>;
}

export interface Run {
  start: IsoDate;
  end: IsoDate;
  length: number;
}

export interface CircleStreak {
  startedOn: IsoDate;
  current: number;
  longest: number;
  keptTotal: number;
  status: CircleStatus;
  /** Oldest first, ending today, at most `shownDays`. */
  days: GroupDay[];
  /** Finished runs, newest first. */
  pastRuns: Run[];
  repairsAvailable: number;
  /** The missed day that may still be bridged, if a penyelamat is available. */
  repairable: IsoDate | null;
  doneToday: string[];
  waitingToday: string[];
  restingToday: string[];
  nextMilestone: number | null;
  reached: number[];
  /** The day each milestone was first reached, for the activity list. */
  milestoneDays: { days: number; date: IsoDate }[];
}

/** A member's day, from their own progress_logs minutes. */
export function ownDay(
  totals: Map<IsoDate, number>,
  date: IsoDate,
  today: IsoDate,
  workDays: readonly IsoWeekday[],
): MemberDay {
  const minutes = Math.max(0, totals.get(date) ?? 0);
  if (minutes >= contributionMinutes) return { state: "active", minutes };
  if (date === today) return { state: "pending", minutes };
  return { state: workDays.includes(isoWeekday(date)) ? "missed" : "rest", minutes };
}

export function ownDayReader(entries: DayEntry[], today: IsoDate, workDays: readonly IsoWeekday[]) {
  const totals = minutesByDate(entries);
  return (date: IsoDate) => ownDay(totals, date, today, workDays);
}

function groupState(states: MemberDayState[], isToday: boolean): Exclude<GroupDayState, "repaired"> {
  const counted = states.filter((state) => state !== "away");
  const anyActive = counted.includes("active");
  if (isToday) {
    if (counted.every((state) => state === "rest")) return "rest";
    return counted.every((state) => state === "active" || state === "rest") && anyActive ? "kept" : "pending";
  }
  if (counted.includes("missed")) return "missed";
  return anyActive ? "kept" : "rest";
}

export function computeCircleStreak({
  members,
  startedOn,
  today,
  repairs,
  historyStart,
  shownDays = 14,
}: {
  members: CircleMemberInput[];
  startedOn: IsoDate;
  today: IsoDate;
  repairs: readonly IsoDate[];
  /** Earliest date with reliable history (the progress log is read for 56 days). */
  historyStart: IsoDate;
  shownDays?: number;
}): CircleStreak {
  const from = startedOn > historyStart ? startedOn : historyStart;
  const dates = from > today ? [] : datesBetween(from, addDays(today, 1));
  const repaired = new Set(repairs);

  const days: GroupDay[] = dates.map((date) => {
    const states: Record<string, MemberDayState> = {};
    for (const member of members) states[member.id] = date < member.joinedOn ? "away" : member.day(date).state;
    const base = groupState(Object.values(states), date === today);
    return { date, state: base === "missed" && repaired.has(date) ? "repaired" : base, members: states };
  });

  let run = 0;
  let runStart: IsoDate | null = null;
  let lastKept: IsoDate | null = null;
  let longest = 0;
  let keptTotal = 0;
  const pastRuns: Run[] = [];
  const milestoneDays: { days: number; date: IsoDate }[] = [];
  for (const day of days) {
    if (day.state === "kept") {
      run += 1;
      keptTotal += 1;
      runStart ??= day.date;
      lastKept = day.date;
      if (run > longest && (streakMilestones as readonly number[]).includes(run)) {
        milestoneDays.push({ days: run, date: day.date });
      }
    } else if (day.state === "missed") {
      if (run > 0 && runStart && lastKept) pastRuns.unshift({ start: runStart, end: lastKept, length: run });
      run = 0;
      runStart = null;
    }
    longest = Math.max(longest, run);
  }

  const earned = repairStartBalance + Math.floor(keptTotal / repairEveryKeptDays);
  const repairsAvailable = Math.max(0, Math.min(repairMaxBalance, earned - repaired.size));
  const lastMissed = days.findLast((day) => day.state === "missed")?.date ?? null;
  const repairable =
    repairsAvailable > 0 && lastMissed !== null && lastMissed >= addDays(today, -repairWindowDays) ? lastMissed : null;

  const todayDay = days.at(-1);
  const todayStates = todayDay?.date === today ? Object.entries(todayDay.members) : [];
  const pick = (wanted: MemberDayState) => todayStates.filter(([, state]) => state === wanted).map(([id]) => id);

  let status: CircleStatus;
  if (todayDay?.state === "kept") status = "kept";
  else if (todayDay?.state === "rest") status = "resting";
  else if (run > 0) status = "at_risk";
  else if (lastMissed !== null && lastMissed >= addDays(today, -repairWindowDays)) status = "broken";
  else status = "starting";

  return {
    startedOn,
    current: run,
    longest,
    keptTotal,
    status,
    days: days.slice(-shownDays),
    pastRuns,
    repairsAvailable,
    repairable,
    doneToday: pick("active"),
    waitingToday: pick("pending"),
    restingToday: pick("rest"),
    nextMilestone: streakMilestones.find((milestone) => milestone > run) ?? null,
    reached: streakMilestones.filter((milestone) => longest >= milestone),
    milestoneDays,
  };
}
