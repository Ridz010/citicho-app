"use server";

import { assistantFeature, type AssistantFeature } from "@/features/assistant/domain";
import { readAssignmentFile } from "@/features/assistant/server/file-text";
import { AssistantError, completeJson, type UserContent } from "@/features/assistant/server/openrouter";
import { reserveAssistantRequest } from "@/features/assistant/server/usage";
import {
  buildGroupDraftPrompt,
  groupDraftRequestSchema,
  groupTaskDraftJsonSchema,
  normalizeGroupDraft,
  type GroupTaskDraft,
} from "./domain/group-task-draft";
import { getSocialContext, isUuid } from "./server/queries";
import { listGroupMemberships } from "./server/repository";

/**
 * The assistant for Tugas Kelompok: a sentence, pasted text or a file in,
 * one group task with parts out. It only fills the form; nothing is saved.
 * Requests count toward the same hourly assistant limit as the personal
 * planner (the sentence as "parse_deadline", text and files as
 * "parse_many" and "analyze_file").
 */
export type GroupDraftResult = { ok: true; data: GroupTaskDraft; model: string } | { ok: false; code: string };

async function groupSize(groupId: string): Promise<number | null> {
  if (!isUuid(groupId)) return null;
  const { supabase } = await getSocialContext();
  try {
    // RLS: an empty list means the caller is not a member.
    const members = await listGroupMemberships(supabase, [groupId]);
    return members.length || null;
  } catch {
    return null;
  }
}

async function draft(
  user: UserContent,
  options: { language: "id" | "en"; memberCount: number; source: "sentence" | "text" | "file"; fallbackTitle: string; feature: AssistantFeature },
): Promise<GroupDraftResult> {
  const { user: session, supabase, profile, today } = await getSocialContext();
  const reservation = await reserveAssistantRequest(supabase, session.id, options.feature);
  if (reservation !== "ok") return { ok: false, code: reservation };
  try {
    const { data: raw, model } = await completeJson({
      system: buildGroupDraftPrompt({
        today,
        timeZone: profile.timeZone,
        language: options.language,
        memberCount: options.memberCount,
        source: options.source,
      }),
      user,
      schemaName: "group_task_draft",
      schema: groupTaskDraftJsonSchema,
      maxTokens: 1500,
    });
    const result = normalizeGroupDraft(raw, { today, fallbackTitle: options.fallbackTitle });
    if (!result) throw new AssistantError("invalid_output", "no group task in the reply");
    return { ok: true, data: result, model };
  } catch (error) {
    const code = error instanceof AssistantError ? error.code : "upstream";
    console.error(`[assistant] group draft ${code}`, error instanceof Error ? (error.cause ?? error) : error);
    return { ok: false, code };
  }
}

/** A sentence or pasted text describing the assignment. */
export async function draftGroupTaskFromText(input: {
  groupId: string;
  text: string;
  language: string;
  source: "sentence" | "text";
}): Promise<GroupDraftResult> {
  const memberCount = await groupSize(input.groupId);
  if (!memberCount) return { ok: false, code: "not_found" };
  const parsed = groupDraftRequestSchema.safeParse({ text: input.text, language: input.language, memberCount });
  if (!parsed.success) return { ok: false, code: parsed.error.issues[0]?.message ?? "invalid_input" };
  const source = input.source === "sentence" ? "sentence" : "text";
  return draft(parsed.data.text, {
    language: parsed.data.language,
    memberCount,
    source,
    fallbackTitle: parsed.data.text.slice(0, 80),
    feature: source === "sentence" ? assistantFeature.parseDeadline : assistantFeature.parseMany,
  });
}

/** An assignment file (PDF, Word, text or a photo), read in memory and discarded. */
export async function draftGroupTaskFromFile(formData: FormData): Promise<GroupDraftResult> {
  const memberCount = await groupSize(String(formData.get("groupId") ?? ""));
  if (!memberCount) return { ok: false, code: "not_found" };
  const language = formData.get("language") === "en" ? "en" : "id";
  const file = await readAssignmentFile(formData.get("file"));
  if (!file.ok) return { ok: false, code: file.code };
  const name = formData.get("file") instanceof File ? (formData.get("file") as File).name.replace(/\.[^.]+$/, "") : "";
  return draft(file.content, { language, memberCount, source: "file", fallbackTitle: name, feature: assistantFeature.analyzeFile });
}
