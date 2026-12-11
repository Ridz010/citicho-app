import { addDays, datesBetween, isoWeekday, type IsoDate, type IsoWeekday } from "./dates";
import { computeStreak, minutesByDate } from "./streak";

/**
 * "Wrapped": a recap of the last 7 or 28 days told as a few cards. Every
 * number is read from the progress history and the tasks, and compared with
 * the period just before it, so the story is about the person's own trend.
 */

export type WrappedPeriod = "week" | "month";

export const periodDays: Record<WrappedPeriod, number> = { week: 7, month: 28 };

export interface WrappedEntry {
  minutes: number;
  loggedOn: IsoDate;
  effortRating: number | null;
  source: "installment" | "focus";
  deadlineId: string | null;
}

export interface WrappedTask {
  id: string;
  title: string;
  dueDate: IsoDate;
  completedAt: string | null;
}

/** Labels for the kind of rhythm the period showed. */
export type WrappedPersona = "starter" | "steady" | "sprinter" | "punctual" | "installer";

export interface Wrapped {
  period: WrappedPeriod;
  from: IsoDate;
  to: IsoDate;
  totalMinutes: number;
  previousMinutes: number;
  /** Percent change against the previous period; null when it had no work. */
  changePercent: number | null;
  activeDays: number;
  /** Minutes per day of the period, oldest first. */
  days: { date: IsoDate; minutes: number }[];
  sessions: number;
  focusSessions: number;
  bestDay: { date: IsoDate; minutes: number } | null;
  topWeekday: IsoWeekday | null;
  topTask: { id: string; title: string; minutes: number } | null;
  tasksFinished: number;
  tasksFinishedOnTime: number;
  averageEffort: number | null;
  previousAverageEffort: number | null;
  longestStreak: number;
  persona: WrappedPersona;
}

function average(values: number[]) {
  return values.length ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10 : null;
}

function within(date: IsoDate, from: IsoDate, to: IsoDate) {
  return date >= from && date <= to;
}

export function buildWrapped({
  period,
  today,
  entries,
  tasks,
  workDays,
  timeZoneDate,
}: {
  period: WrappedPeriod;
  today: IsoDate;
  entries: WrappedEntry[];
  tasks: WrappedTask[];
  workDays: readonly IsoWeekday[];
  timeZoneDate: (timestamp: string) => IsoDate;
}): Wrapped {
  const length = periodDays[period];
  const from = addDays(today, -(length - 1));
  const previousFrom = addDays(from, -length);
  const previousTo = addDays(from, -1);

  const inPeriod = entries.filter((entry) => within(entry.loggedOn, from, today));
  const inPrevious = entries.filter((entry) => within(entry.loggedOn, previousFrom, previousTo));
  const sum = (list: WrappedEntry[]) => Math.max(0, list.reduce((total, entry) => total + entry.minutes, 0));

  const totalMinutes = sum(inPeriod);
  const previousMinutes = sum(inPrevious);
  const positive = inPeriod.filter((entry) => entry.minutes > 0);

  const totals = minutesByDate(inPeriod);
  const days = datesBetween(from, addDays(today, 1)).map((date) => ({ date, minutes: Math.max(0, totals.get(date) ?? 0) }));
  const activeDays = days.filter((day) => day.minutes > 0).length;
  const bestDay = days.reduce<{ date: IsoDate; minutes: number } | null>(
    (best, day) => (day.minutes > 0 && (!best || day.minutes > best.minutes) ? day : best),
    null,
  );

  const byWeekday = new Map<IsoWeekday, number>();
  for (const day of days) byWeekday.set(isoWeekday(day.date), (byWeekday.get(isoWeekday(day.date)) ?? 0) + day.minutes);
  let topWeekday: IsoWeekday | null = null;
  for (const [weekday, minutes] of byWeekday) {
    if (minutes > 0 && (topWeekday === null || minutes > byWeekday.get(topWeekday)!)) topWeekday = weekday;
  }

  const byTask = new Map<string, number>();
  for (const entry of inPeriod) {
    if (entry.deadlineId) byTask.set(entry.deadlineId, (byTask.get(entry.deadlineId) ?? 0) + entry.minutes);
  }
  const titles = new Map(tasks.map((task) => [task.id, task.title]));
  let topTask: Wrapped["topTask"] = null;
  for (const [id, minutes] of byTask) {
    const title = titles.get(id);
    if (title && minutes > 0 && (!topTask || minutes > topTask.minutes)) topTask = { id, title, minutes };
  }

  const finished = tasks.filter((task) => task.completedAt && within(timeZoneDate(task.completedAt), from, today));
  const tasksFinishedOnTime = finished.filter((task) => timeZoneDate(task.completedAt!) <= task.dueDate).length;

  const ratings = (list: WrappedEntry[]) =>
    list.filter((entry) => entry.minutes > 0 && entry.effortRating !== null).map((entry) => entry.effortRating!);

  const longestStreak = computeStreak({ entries: inPeriod, today, workDays, historyDays: length }).longest;

  return {
    period,
    from,
    to: today,
    totalMinutes,
    previousMinutes,
    changePercent: previousMinutes > 0 ? Math.round(((totalMinutes - previousMinutes) / previousMinutes) * 100) : null,
    activeDays,
    days,
    sessions: positive.length,
    focusSessions: positive.filter((entry) => entry.source === "focus").length,
    bestDay,
    topWeekday,
    topTask,
    tasksFinished: finished.length,
    tasksFinishedOnTime,
    averageEffort: average(ratings(inPeriod)),
    previousAverageEffort: average(ratings(inPrevious)),
    longestStreak,
    persona: pickPersona({ totalMinutes, activeDays, length, bestDay, finished: finished.length, onTime: tasksFinishedOnTime }),
  };
}

/** The first label that fits, from the most specific to the default. */
function pickPersona({
  totalMinutes,
  activeDays,
  length,
  bestDay,
  finished,
  onTime,
}: {
  totalMinutes: number;
  activeDays: number;
  length: number;
  bestDay: { minutes: number } | null;
  finished: number;
  onTime: number;
}): WrappedPersona {
  if (totalMinutes === 0) return "starter";
  if (activeDays / length >= 0.6) return "steady";
  if (finished >= 2 && onTime === finished) return "punctual";
  if (bestDay && bestDay.minutes / totalMinutes >= 0.5) return "sprinter";
  return "installer";
}
