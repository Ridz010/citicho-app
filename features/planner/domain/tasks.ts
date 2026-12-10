import type { WorkloadStatus } from "@/lib/workload";
import { daysBetween, type IsoDate } from "./dates";

/**
 * Task rules that sit beside the schedule: how hard a task is, which board
 * column it is in, how urgent it is, and how heavy a load feels.
 * See docs/BUSINESS_LOGIC.md for the reasoning behind each number.
 */

export type Difficulty = 1 | 2 | 3 | 4 | 5;
export const difficulties: readonly Difficulty[] = [1, 2, 3, 4, 5];
export const defaultDifficulty: Difficulty = 3;

export function isDifficulty(value: unknown): value is Difficulty {
  return difficulties.includes(value as Difficulty);
}

export type TaskStatus = "todo" | "doing" | "done";
export const taskStatuses: readonly TaskStatus[] = ["todo", "doing", "done"];

export function isTaskStatus(value: unknown): value is TaskStatus {
  return taskStatuses.includes(value as TaskStatus);
}

/**
 * An hour of hard work drains more than an hour of easy work. The weight
 * turns planned minutes into "effort minutes" for the workload score only;
 * the schedule itself always uses real minutes, so free hours are never
 * exceeded.
 */
export const difficultyWeight: Record<Difficulty, number> = {
  1: 0.8,
  2: 0.9,
  3: 1,
  4: 1.2,
  5: 1.4,
};

export interface TaskFacts {
  id: string;
  dueDate: IsoDate;
  difficulty: Difficulty;
  status: TaskStatus;
  estimatedMinutes: number;
  completedMinutes: number;
}

/** A task leaves the plan when it is on the Done column or fully worked. */
export function isFinished(task: Pick<TaskFacts, "status" | "estimatedMinutes" | "completedMinutes">) {
  return task.status === "done" || task.completedMinutes >= task.estimatedMinutes;
}

/** Earliest due date first; on the same day, the harder task goes first. */
export function compareTasks(a: TaskFacts, b: TaskFacts): number {
  if (a.dueDate !== b.dueDate) return a.dueDate < b.dueDate ? -1 : 1;
  if (a.difficulty !== b.difficulty) return b.difficulty - a.difficulty;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

export type PriorityLevel = "high" | "medium" | "low";
export type PriorityReason = "overdue" | "due_soon" | "due_this_week" | "hard";

export interface Priority {
  level: PriorityLevel;
  /** Why, in the order they matter. Shown to the person, so never empty. */
  reasons: PriorityReason[];
  daysLeft: number;
}

const soonDays = 3;
const weekDays = 7;

/**
 * Plain rules a person can check by hand:
 * - high: overdue, due within 3 days, or hard (4-5) and due within a week
 * - medium: due within a week, or hard
 * - low: everything else
 */
export function taskPriority(task: Pick<TaskFacts, "dueDate" | "difficulty">, today: IsoDate): Priority {
  const daysLeft = daysBetween(today, task.dueDate);
  const hard = task.difficulty >= 4;
  const reasons: PriorityReason[] = [];

  if (daysLeft <= 0) reasons.push("overdue");
  else if (daysLeft <= soonDays) reasons.push("due_soon");
  else if (daysLeft <= weekDays) reasons.push("due_this_week");
  if (hard) reasons.push("hard");

  const level: PriorityLevel =
    daysLeft <= soonDays || (hard && daysLeft <= weekDays)
      ? "high"
      : daysLeft <= weekDays || hard
        ? "medium"
        : "low";

  return { level, reasons, daysLeft };
}

// ---------------------------------------------------------------------------
// Workload score
// ---------------------------------------------------------------------------

/**
 * 0 means nothing planned, 100 means the free time is exactly full of
 * average-difficulty work. It can pass 100: that is the overload the
 * person needs to see, so it is never capped.
 */
export function workloadScore(effortMinutes: number, capacityMinutes: number | null): number | null {
  if (!capacityMinutes || capacityMinutes <= 0) return null;
  return Math.round((effortMinutes / capacityMinutes) * 100);
}

/** Same thresholds as the landing page: up to 70 is comfortable, up to 100 busy. */
export function scoreStatus(score: number): WorkloadStatus {
  if (score <= 70) return "comfortable";
  if (score <= 100) return "busy";
  return "overload";
}

export function effortMinutes(
  minutes: number,
  difficulty: Difficulty,
  weights: Readonly<Record<Difficulty, number>> = difficultyWeight,
): number {
  return minutes * weights[difficulty];
}
