import { z } from "zod";
import { isIsoDate, type IsoDate } from "@/features/planner/domain/dates";
import { slotMinutes } from "@/features/planner/domain/schedule";
import { defaultDifficulty, isDifficulty, type Difficulty } from "@/features/planner/domain/tasks";
import { deadlineLimits, hoursToMinutes } from "@/features/planner/domain/validation";

/**
 * Tugas Kelompok: one shared task split into parts that members take.
 * Taking a part creates one ordinary task in that member's own planner, so
 * scheduling, Skor Beban and Cicilan 30 Menit stay with the existing engine.
 * These rules are pure; the database enforces the same limits again.
 */

export type PartStatus = "open" | "claimed" | "done";

export interface GroupTaskPart {
  id: string;
  position: number;
  title: string;
  estimatedMinutes: number;
  completedMinutes: number;
  status: PartStatus;
  assigneeId: string | null;
  /** Only meaningful to the assignee: their own personal task. */
  deadlineId: string | null;
  /** The assignee's own copy as it stands in their planner; null for everyone else. */
  personal?: { dueDate: IsoDate; title: string } | null;
}

export interface GroupTask {
  id: string;
  title: string;
  description: string;
  dueDate: IsoDate;
  difficulty: Difficulty;
  createdBy: string | null;
  createdAt: string;
  parts: GroupTaskPart[];
}

export const groupTaskLimits = {
  maxParts: 12,
  titleMaxLength: deadlineLimits.titleMaxLength,
  descriptionMaxLength: deadlineLimits.descriptionMaxLength,
  minHours: deadlineLimits.minHours,
  maxHours: deadlineLimits.maxHours,
} as const;

const hours = z.coerce
  .number({ error: "invalid_number" })
  .refine(Number.isFinite, { error: "invalid_number" })
  .min(groupTaskLimits.minHours, { error: "too_small" })
  .max(groupTaskLimits.maxHours, { error: "too_large" });

export const partInputSchema = z.object({
  title: z.string().trim().min(1, { error: "required" }).max(groupTaskLimits.titleMaxLength, { error: "too_long" }),
  hours,
});

/** Editing a task: everything but the parts. */
export const groupTaskEditSchema = z.object({
  title: z.string().trim().min(1, { error: "required" }).max(groupTaskLimits.titleMaxLength, { error: "too_long" }),
  description: z.string().trim().max(groupTaskLimits.descriptionMaxLength, { error: "too_long" }).default(""),
  dueDate: z.string().trim().refine(isIsoDate, { error: "invalid_date" }),
  difficulty: z.coerce
    .number({ error: "invalid_number" })
    .int({ error: "invalid_number" })
    .refine(isDifficulty, { error: "invalid_number" })
    .transform((value) => value as Difficulty),
});

export const groupTaskInputSchema = z.object({
  title: z.string().trim().min(1, { error: "required" }).max(groupTaskLimits.titleMaxLength, { error: "too_long" }),
  description: z.string().trim().max(groupTaskLimits.descriptionMaxLength, { error: "too_long" }).default(""),
  dueDate: z.string().trim().refine(isIsoDate, { error: "invalid_date" }),
  difficulty: z.coerce
    .number({ error: "invalid_number" })
    .int({ error: "invalid_number" })
    .refine(isDifficulty, { error: "invalid_number" })
    .default(defaultDifficulty)
    .transform((value) => value as Difficulty),
  parts: z.array(partInputSchema).min(1, { error: "parts_count" }).max(groupTaskLimits.maxParts, { error: "parts_count" }),
});

export type GroupTaskInput = z.infer<typeof groupTaskInputSchema>;

/** Parts in the shape create_group_task() takes, minutes on the 30-minute grid. */
export function partsPayload(parts: GroupTaskInput["parts"]) {
  return parts.map((part) => ({ title: part.title, minutes: Math.max(slotMinutes, hoursToMinutes(part.hours)) }));
}

/**
 * The title the claimed part gets in the member's planner: the part first
 * (what they will actually do), then the task it belongs to.
 */
export function personalTaskTitle(partTitle: string, taskTitle: string): string {
  const full = `${partTitle.trim()} · ${taskTitle.trim()}`;
  if (full.length <= groupTaskLimits.titleMaxLength) return full;
  return `${full.slice(0, groupTaskLimits.titleMaxLength - 1).trimEnd()}…`;
}

export interface TaskProgress {
  estimatedMinutes: number;
  completedMinutes: number;
  /** 0–100, by minutes; a part marked done counts as its full estimate. */
  percent: number;
  parts: number;
  open: number;
  claimed: number;
  done: number;
  finished: boolean;
}

export function taskProgress(task: Pick<GroupTask, "parts">): TaskProgress {
  let estimated = 0;
  let completed = 0;
  const counts = { open: 0, claimed: 0, done: 0 };
  for (const part of task.parts) {
    estimated += part.estimatedMinutes;
    completed += part.status === "done" ? part.estimatedMinutes : Math.min(part.completedMinutes, part.estimatedMinutes);
    counts[part.status] += 1;
  }
  return {
    estimatedMinutes: estimated,
    completedMinutes: completed,
    percent: estimated ? Math.round((completed / estimated) * 100) : 0,
    parts: task.parts.length,
    ...counts,
    finished: task.parts.length > 0 && counts.done === task.parts.length,
  };
}

/** Unfinished tasks first, soonest due first; finished ones last, newest first. */
export function sortTasks<T extends Pick<GroupTask, "dueDate" | "createdAt" | "parts">>(tasks: T[]): T[] {
  return [...tasks].sort((a, b) => {
    const aDone = taskProgress(a).finished;
    const bDone = taskProgress(b).finished;
    if (aDone !== bDone) return aDone ? 1 : -1;
    if (aDone) return b.createdAt.localeCompare(a.createdAt);
    return a.dueDate.localeCompare(b.dueDate) || a.createdAt.localeCompare(b.createdAt);
  });
}

export interface MemberShare {
  userId: string;
  /** Minutes of parts this member holds or finished. */
  heldMinutes: number;
  doneMinutes: number;
  parts: number;
}

/**
 * Who carries how much of the group's task work. Every member appears, even
 * with nothing taken, so an uneven split is visible rather than hidden.
 */
export function memberShares(tasks: Pick<GroupTask, "parts">[], memberIds: string[]): MemberShare[] {
  const shares = new Map(memberIds.map((userId) => [userId, { userId, heldMinutes: 0, doneMinutes: 0, parts: 0 }]));
  for (const task of tasks) {
    for (const part of task.parts) {
      if (!part.assigneeId) continue;
      const share = shares.get(part.assigneeId);
      if (!share) continue;
      share.heldMinutes += part.estimatedMinutes;
      share.doneMinutes += part.status === "done" ? part.estimatedMinutes : Math.min(part.completedMinutes, part.estimatedMinutes);
      share.parts += 1;
    }
  }
  return [...shares.values()].sort((a, b) => b.heldMinutes - a.heldMinutes);
}

/** What the signed-in member may do with one part. */
export function partActions(
  part: Pick<GroupTaskPart, "status" | "assigneeId">,
  context: { meId: string; isOwner: boolean; isCreator: boolean; overdue: boolean; partCount: number },
) {
  const mine = part.assigneeId === context.meId;
  return {
    claim: part.status === "open" && !context.overdue,
    release: part.status === "claimed" && mine,
    unassign: part.status === "claimed" && !mine && context.isOwner,
    remove: part.status === "open" && (context.isOwner || context.isCreator) && context.partCount > 1,
    edit: part.status === "open" && (context.isOwner || context.isCreator),
    openPersonal: mine && part.status !== "open",
  };
}

/**
 * Whether the holder's own copy no longer matches the group task (the
 * deadline or title changed after they took the part). The holder decides
 * whether to bring it in line; nothing changes their planner by itself.
 */
export function partOutOfSync(part: Pick<GroupTaskPart, "status" | "personal" | "title">, task: Pick<GroupTask, "dueDate" | "title">) {
  if (part.status !== "claimed" || !part.personal) return { due: false, title: false };
  return {
    due: part.personal.dueDate !== task.dueDate,
    title: part.personal.title !== personalTaskTitle(part.title, task.title),
  };
}
