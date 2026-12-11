import { addDays, datesBetween, isoWeekday, type IsoDate, type IsoWeekday } from "./dates";

/**
 * The streak counts days with any finished work (net minutes above zero).
 * It is forgiving on purpose, so it builds a habit instead of guilt:
 * - a day off (not one of the person's work days) without work does not break it;
 * - today does not break it until today is over;
 * - only a missed work day resets it.
 */

export interface DayEntry {
  minutes: number;
  loggedOn: IsoDate;
}

export type StreakDayState = "active" | "rest" | "missed" | "pending";

export interface StreakDay {
  date: IsoDate;
  minutes: number;
  state: StreakDayState;
}

export interface Streak {
  current: number;
  /** Longest run inside the history we read (eight weeks). */
  longest: number;
  activeToday: boolean;
  /** The streak is alive but ends tonight unless today gets some work. */
  atRisk: boolean;
  /** Oldest first, ending today. */
  days: StreakDay[];
  nextMilestone: number | null;
  reached: number[];
}

export const streakMilestones = [3, 7, 14, 21, 30, 50] as const;

export function minutesByDate(entries: DayEntry[]): Map<IsoDate, number> {
  const totals = new Map<IsoDate, number>();
  for (const entry of entries) totals.set(entry.loggedOn, (totals.get(entry.loggedOn) ?? 0) + entry.minutes);
  return totals;
}

function dayState(date: IsoDate, minutes: number, today: IsoDate, workDays: readonly IsoWeekday[]): StreakDayState {
  if (minutes > 0) return "active";
  if (date === today) return "pending";
  return workDays.includes(isoWeekday(date)) ? "missed" : "rest";
}

export function computeStreak({
  entries,
  today,
  workDays,
  historyDays,
  shownDays = 28,
}: {
  entries: DayEntry[];
  today: IsoDate;
  workDays: readonly IsoWeekday[];
  historyDays: number;
  shownDays?: number;
}): Streak {
  const totals = minutesByDate(entries);
  const dates = datesBetween(addDays(today, -(historyDays - 1)), addDays(today, 1));
  const days = dates.map((date) => {
    const minutes = Math.max(0, totals.get(date) ?? 0);
    return { date, minutes, state: dayState(date, minutes, today, workDays) };
  });

  // Walk forward once: a missed day resets the run, rest and pending days pause it.
  let run = 0;
  let longest = 0;
  for (const day of days) {
    if (day.state === "active") run += 1;
    else if (day.state === "missed") run = 0;
    longest = Math.max(longest, run);
  }

  const activeToday = days.at(-1)?.state === "active";
  const reached = streakMilestones.filter((milestone) => run >= milestone);
  return {
    current: run,
    longest,
    activeToday,
    atRisk: run > 0 && !activeToday,
    days: days.slice(-shownDays),
    nextMilestone: streakMilestones.find((milestone) => milestone > run) ?? null,
    reached: [...reached],
  };
}
