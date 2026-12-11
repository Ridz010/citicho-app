import { addDays, isoWeekday, type IsoDate, type IsoWeekday } from "./dates";
import { difficultyWeight, type Difficulty } from "./tasks";

/**
 * Wellbeing rules: how a day's work is cut into focus sessions with breaks,
 * which warnings to show, and what the person's own history says about how
 * heavy each difficulty feels to them. All pure, all tested.
 */

// ---------------------------------------------------------------------------
// Focus sessions
// ---------------------------------------------------------------------------

export const focusLimits = {
  focusMinutes: { min: 15, max: 90, step: 15, default: 30 },
  breakMinutes: { min: 5, max: 30, step: 5, default: 5 },
  /** Every fourth break is a long one, three times the short break. */
  longBreakEvery: 4,
  longBreakFactor: 3,
} as const;

export type SessionBlock =
  | { kind: "focus"; minutes: number }
  | { kind: "break"; minutes: number; long: boolean };

/**
 * Cuts a stretch of work into focus blocks with a break between each pair.
 * No break after the last block: the work is done.
 */
export function sessionBlocks(workMinutes: number, focusMinutes: number, breakMinutes: number): SessionBlock[] {
  const blocks: SessionBlock[] = [];
  let left = workMinutes;
  let focusCount = 0;
  while (left > 0) {
    const minutes = Math.min(focusMinutes, left);
    blocks.push({ kind: "focus", minutes });
    left -= minutes;
    focusCount += 1;
    if (left > 0) {
      const long = focusCount % focusLimits.longBreakEvery === 0;
      blocks.push({
        kind: "break",
        minutes: long ? breakMinutes * focusLimits.longBreakFactor : breakMinutes,
        long,
      });
    }
  }
  return blocks;
}

// ---------------------------------------------------------------------------
// Habits learned from the progress history
// ---------------------------------------------------------------------------

export interface ProgressEntry {
  minutes: number;
  difficulty: Difficulty;
  effortRating: number | null;
  loggedOn: IsoDate;
}

export interface Habits {
  /** Rated sessions in the history; the rest of the summary means little below ~5. */
  ratedSessions: number;
  /** Average felt effort (1 to 5) per difficulty, when that difficulty was rated. */
  feltByDifficulty: Partial<Record<Difficulty, number>>;
  /** Weekdays with the most work done, busiest first. */
  busiestWeekdays: IsoWeekday[];
  /** Net minutes worked in the last 7 days and the 7 before them. */
  lastWeekMinutes: number;
  weekBeforeMinutes: number;
  /** Average felt effort in the last 7 days and the 7 before; null without ratings. */
  lastWeekEffort: number | null;
  weekBeforeEffort: number | null;
}

const minimumRatingsToLearn = 3;
const learningStep = 0.1;

function average(values: number[]): number | null {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

export function summarizeHabits(entries: ProgressEntry[], today: IsoDate): Habits {
  const rated = entries.filter((entry) => entry.effortRating !== null && entry.minutes > 0);
  const feltByDifficulty: Partial<Record<Difficulty, number>> = {};
  for (const level of [1, 2, 3, 4, 5] as Difficulty[]) {
    const ratings = rated.filter((entry) => entry.difficulty === level).map((entry) => entry.effortRating!);
    if (ratings.length >= minimumRatingsToLearn) feltByDifficulty[level] = average(ratings)!;
  }

  const minutesByWeekday = new Map<IsoWeekday, number>();
  for (const entry of entries) {
    const day = isoWeekday(entry.loggedOn);
    minutesByWeekday.set(day, (minutesByWeekday.get(day) ?? 0) + entry.minutes);
  }
  const busiestWeekdays = [...minutesByWeekday.entries()]
    .filter(([, minutes]) => minutes > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([day]) => day);

  const lastWeekStart = addDays(today, -6);
  const weekBeforeStart = addDays(today, -13);
  const inRange = (entry: ProgressEntry, from: IsoDate, to: IsoDate) =>
    entry.loggedOn >= from && entry.loggedOn <= to;
  const lastWeek = entries.filter((entry) => inRange(entry, lastWeekStart, today));
  const weekBefore = entries.filter((entry) => inRange(entry, weekBeforeStart, addDays(lastWeekStart, -1)));
  const ratingsOf = (list: ProgressEntry[]) =>
    list.filter((entry) => entry.effortRating !== null && entry.minutes > 0).map((entry) => entry.effortRating!);

  return {
    ratedSessions: rated.length,
    feltByDifficulty,
    busiestWeekdays,
    lastWeekMinutes: lastWeek.reduce((sum, entry) => sum + entry.minutes, 0),
    weekBeforeMinutes: weekBefore.reduce((sum, entry) => sum + entry.minutes, 0),
    lastWeekEffort: average(ratingsOf(lastWeek)),
    weekBeforeEffort: average(ratingsOf(weekBefore)),
  };
}

/**
 * The person's own weights. When sessions of a difficulty are rated heavier
 * than the difficulty itself (e.g. "average" tasks keep being rated 4), that
 * difficulty weighs 10% more per point, and lighter ratings weigh less.
 * Clamped to 0.5 to 2 so a few odd ratings cannot swing the score wildly.
 */
export function personalWeights(habits: Habits): Record<Difficulty, number> {
  const weights = { ...difficultyWeight };
  for (const level of [1, 2, 3, 4, 5] as Difficulty[]) {
    const felt = habits.feltByDifficulty[level];
    if (felt === undefined) continue;
    const adjusted = difficultyWeight[level] * (1 + learningStep * (felt - level));
    weights[level] = Math.min(2, Math.max(0.5, Math.round(adjusted * 100) / 100));
  }
  return weights;
}

// ---------------------------------------------------------------------------
// Warnings and suggestions
// ---------------------------------------------------------------------------

export type WellbeingAlert =
  | { kind: "heavy_today"; score: number }
  | { kind: "overloaded_week"; weekStart: IsoDate; score: number }
  | { kind: "heavy_streak"; days: number }
  | { kind: "no_rest_day" }
  | { kind: "unplanned_work"; minutes: number }
  | { kind: "feeling_heavier"; from: number; to: number };

const heavyScore = 100;
const streakScore = 90;
const streakLength = 3;

/**
 * Warnings in order of urgency. Each one names a concrete cause so the
 * banner can say what to do, not just that something is wrong.
 */
export function wellbeingAlerts(input: {
  today: IsoDate;
  days: { date: IsoDate; score: number | null }[];
  weeks: { weekStart: IsoDate; score: number | null }[];
  workDays: readonly IsoWeekday[];
  unplannedMinutes: number;
  habits: Habits;
}): WellbeingAlert[] {
  const alerts: WellbeingAlert[] = [];
  const todayScore = input.days.find((day) => day.date === input.today)?.score ?? null;
  if (todayScore !== null && todayScore > heavyScore) alerts.push({ kind: "heavy_today", score: todayScore });

  const overloaded = input.weeks
    .slice(0, 2)
    .find((week) => week.score !== null && week.score > heavyScore);
  if (overloaded) alerts.push({ kind: "overloaded_week", weekStart: overloaded.weekStart, score: overloaded.score! });

  if (input.unplannedMinutes > 0) alerts.push({ kind: "unplanned_work", minutes: input.unplannedMinutes });

  let run = 0;
  let longest = 0;
  for (const day of input.days.slice(0, 7)) {
    run = day.score !== null && day.score >= streakScore ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  if (longest >= streakLength) alerts.push({ kind: "heavy_streak", days: longest });

  const { lastWeekEffort, weekBeforeEffort } = input.habits;
  if (lastWeekEffort !== null && weekBeforeEffort !== null && lastWeekEffort - weekBeforeEffort >= 0.75) {
    alerts.push({
      kind: "feeling_heavier",
      from: Math.round(weekBeforeEffort * 10) / 10,
      to: Math.round(lastWeekEffort * 10) / 10,
    });
  }

  if (input.workDays.length === 7) alerts.push({ kind: "no_rest_day" });
  return alerts;
}

