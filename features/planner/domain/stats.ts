import { addDays, datesBetween, startOfWeek, type IsoDate } from "./dates";
import type { ProgressEntry } from "./wellbeing";

/**
 * Weekly statistics, read only from the progress history and the tasks.
 * Every number on the statistics page comes from here, so each one can be
 * traced back to rows the person created.
 */

export interface FinishedTask {
  dueDate: IsoDate;
  completedAt: string | null;
  estimatedMinutes: number;
  completedMinutes: number;
}

export interface WeekStats {
  weekStart: IsoDate;
  /** Net minutes worked per day, Monday first. Undone installments subtract. */
  minutesByDay: { date: IsoDate; minutes: number }[];
  totalMinutes: number;
  /** Installments and focus sessions marked done (undo rows not counted). */
  sessions: number;
  focusSessions: number;
  averageEffort: number | null;
  tasksFinished: number;
  tasksFinishedOnTime: number;
  /** Hours left unused on tasks finished early: a hint that estimates run high. */
  minutesSavedOnFinished: number;
}

export interface StatsEntry extends ProgressEntry {
  source: "installment" | "focus";
  /** Null once the task was deleted; the minutes still count. */
  deadlineId: string | null;
}

export function weekStats(
  weekStart: IsoDate,
  entries: StatsEntry[],
  tasks: FinishedTask[],
  timeZoneDate: (timestamp: string) => IsoDate,
): WeekStats {
  const days = datesBetween(weekStart, addDays(weekStart, 7));
  const inWeek = entries.filter((entry) => entry.loggedOn >= weekStart && entry.loggedOn <= days[6]);
  const minutesByDay = days.map((date) => ({
    date,
    minutes: Math.max(0, inWeek.filter((entry) => entry.loggedOn === date).reduce((sum, entry) => sum + entry.minutes, 0)),
  }));
  const positive = inWeek.filter((entry) => entry.minutes > 0);
  const ratings = positive.filter((entry) => entry.effortRating !== null).map((entry) => entry.effortRating!);

  const finished = tasks.filter((task) => {
    if (!task.completedAt) return false;
    const day = timeZoneDate(task.completedAt);
    return day >= weekStart && day <= days[6];
  });

  return {
    weekStart,
    minutesByDay,
    totalMinutes: minutesByDay.reduce((sum, day) => sum + day.minutes, 0),
    sessions: positive.length,
    focusSessions: positive.filter((entry) => entry.source === "focus").length,
    averageEffort: ratings.length ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10 : null,
    tasksFinished: finished.length,
    tasksFinishedOnTime: finished.filter((task) => timeZoneDate(task.completedAt!) <= task.dueDate).length,
    minutesSavedOnFinished: finished.reduce(
      (sum, task) => sum + Math.max(0, task.estimatedMinutes - task.completedMinutes),
      0,
    ),
  };
}

/** This week and the ones before it, newest first. */
export function recentWeekStarts(today: IsoDate, count: number): IsoDate[] {
  const current = startOfWeek(today);
  return Array.from({ length: count }, (_, index) => addDays(current, -7 * index));
}
