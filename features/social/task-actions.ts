"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { hoursToMinutes, dueDateProblem } from "@/features/planner/domain/validation";
import { routes } from "@/lib/routes";
import { groupTaskEditSchema, groupTaskInputSchema, partInputSchema, partsPayload, personalTaskTitle } from "./domain/group-tasks";
import {
  SocialError,
  claimPart,
  deleteGroupTask,
  deleteTaskPart,
  findGroupTask,
  findTaskPart,
  getGroup,
  insertGroupTask,
  insertTaskPart,
  releasePart,
  syncMyPart,
  updateGroupTask as patchGroupTask,
  updateTaskPart as patchTaskPart,
} from "./server/repository";
import { getSocialContext } from "./server/queries";
import { groupTaskContent } from "./task-content";

/**
 * Tugas Kelompok changes. Input is validated here; the database functions
 * check membership, roles, part state and deadlines again. The only write
 * that reaches a personal planner is claimTaskPart, made by that person,
 * and the delete they choose when letting a part go.
 */
type Result<Data = void> = { ok: true; data?: Data } | { ok: false; code: string };

const id = z.uuid();
const language = z.enum(["id", "en"]).catch("id");

async function run<Data>(work: () => Promise<Data>): Promise<Result<Data>> {
  try {
    const data = await work();
    revalidatePath(routes.dashboard, "layout");
    return { ok: true, data };
  } catch (error) {
    return { ok: false, code: error instanceof SocialError ? error.code : "save_failed" };
  }
}

export async function createGroupTask(input: {
  groupId: string;
  title: string;
  description: string;
  dueDate: string;
  difficulty: number;
  parts: { title: string; hours: number }[];
}): Promise<Result<{ id: string }>> {
  const groupId = id.safeParse(input.groupId);
  const parsed = groupTaskInputSchema.safeParse(input);
  if (!groupId.success) return { ok: false, code: "not_found" };
  if (!parsed.success) {
    const partsIssue = parsed.error.issues.some((issue) => issue.path.length === 1 && issue.path[0] === "parts");
    return { ok: false, code: partsIssue ? "parts_count" : "invalid_input" };
  }
  const { supabase, today } = await getSocialContext();
  const problem = dueDateProblem(parsed.data.dueDate, today);
  if (problem) return { ok: false, code: problem === "in_past" ? "due_in_past" : "due_too_far" };

  return run(async () => ({
    id: await insertGroupTask(supabase, {
      groupId: groupId.data,
      title: parsed.data.title,
      description: parsed.data.description,
      dueDate: parsed.data.dueDate,
      difficulty: parsed.data.difficulty,
      parts: partsPayload(parsed.data.parts),
    }),
  }));
}

export async function addTaskPart(input: { taskId: string; title: string; hours: number }): Promise<Result> {
  const taskId = id.safeParse(input.taskId);
  const part = partInputSchema.safeParse(input);
  if (!taskId.success) return { ok: false, code: "not_found" };
  if (!part.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  return run(async () => {
    await insertTaskPart(supabase, taskId.data, part.data.title, Math.max(30, hoursToMinutes(part.data.hours)));
  });
}

export async function removeTaskPart(input: { partId: string }): Promise<Result> {
  const partId = id.safeParse(input.partId);
  if (!partId.success) return { ok: false, code: "not_found" };
  const { supabase } = await getSocialContext();
  return run(() => deleteTaskPart(supabase, partId.data));
}

export async function removeGroupTask(input: { taskId: string }): Promise<Result> {
  const taskId = id.safeParse(input.taskId);
  if (!taskId.success) return { ok: false, code: "not_found" };
  const { supabase } = await getSocialContext();
  return run(() => deleteGroupTask(supabase, taskId.data));
}

/**
 * Takes an open part: one task appears in the caller's own planner, titled
 * and described in their language. Returns the new personal task's id.
 */
export async function claimTaskPart(input: { partId: string; language: string }): Promise<Result<{ deadlineId: string }>> {
  const partId = id.safeParse(input.partId);
  if (!partId.success) return { ok: false, code: "not_found" };
  const content = groupTaskContent[language.parse(input.language)];
  const { supabase } = await getSocialContext();
  return run(async () => {
    // RLS: a part or task outside the caller's groups is simply not found.
    const part = await findTaskPart(supabase, partId.data);
    if (!part) throw new SocialError("not_found");
    const [task, group] = await Promise.all([findGroupTask(supabase, part.task_id), getGroup(supabase, part.group_id)]);
    if (!task || !group) throw new SocialError("not_found");
    const deadlineId = await claimPart(
      supabase,
      part.id,
      personalTaskTitle(part.title, task.title),
      content.personalDescription(task.title, group.name, task.description).slice(0, 1000),
    );
    return { deadlineId };
  });
}

export async function releaseTaskPart(input: { partId: string; deletePersonal: boolean }): Promise<Result> {
  const parsed = z.object({ partId: id, deletePersonal: z.boolean() }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "not_found" };
  const { supabase } = await getSocialContext();
  return run(() => releasePart(supabase, parsed.data.partId, parsed.data.deletePersonal));
}

/**
 * Changes a task's title, notes, deadline or difficulty (creator or owner).
 * Parts already in members' planners keep their own deadline and title;
 * each holder is told and can bring their copy in line.
 */
export async function updateGroupTask(input: {
  taskId: string;
  title: string;
  description: string;
  dueDate: string;
  difficulty: number;
}): Promise<Result> {
  const taskId = id.safeParse(input.taskId);
  const parsed = groupTaskEditSchema.safeParse(input);
  if (!taskId.success) return { ok: false, code: "not_found" };
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  // The deadline window (today to a year ahead, unless unchanged) is checked
  // by update_group_task() with the caller's own date.
  return run(() => patchGroupTask(supabase, { taskId: taskId.data, ...parsed.data }));
}

/** Renames or resizes a part nobody holds yet (creator or owner). */
export async function updateTaskPart(input: { partId: string; title: string; hours: number }): Promise<Result> {
  const partId = id.safeParse(input.partId);
  const part = partInputSchema.safeParse(input);
  if (!partId.success) return { ok: false, code: "not_found" };
  if (!part.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  return run(() => patchTaskPart(supabase, partId.data, part.data.title, Math.max(30, hoursToMinutes(part.data.hours))));
}

/** The holder's choice: bring their own copy's deadline and title in line with the group task. */
export async function syncMyTaskPart(input: { partId: string }): Promise<Result> {
  const partId = id.safeParse(input.partId);
  if (!partId.success) return { ok: false, code: "not_found" };
  const { supabase } = await getSocialContext();
  return run(async () => {
    const part = await findTaskPart(supabase, partId.data);
    if (!part) throw new SocialError("not_found");
    const task = await findGroupTask(supabase, part.task_id);
    if (!task) throw new SocialError("not_found");
    await syncMyPart(supabase, part.id, personalTaskTitle(part.title, task.title));
  });
}
