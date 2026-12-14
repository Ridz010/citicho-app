"use client";

import { useState, useTransition } from "react";
import type { IsoDate } from "@/features/planner/domain/dates";
import type { Language } from "@/lib/preferences";
import { analyzeTaskFile, draftTasksFromText, extractTaskFileText } from "../actions";
import type { TaskDraft } from "../drafts";
import { draftTasksLocally } from "../local-drafts";
import { isImageFile, readImageText, type OcrProgress } from "../ocr";

export type ReadSource = { kind: "text"; text: string } | { kind: "file"; file: File };

/** How the last rows were read, shown above the review list. */
export type ReadOutcome =
  | { via: "assistant"; model: string }
  /** `reason` is the assistant's error code when it was a fallback, null when chosen. */
  | { via: "local"; reason: string | null };

/**
 * Error codes that mean "the model is not available right now", as opposed
 * to a problem with the file itself. Any of them switches to local reading.
 */
export const fallbackCodes: ReadonlySet<string> = new Set([
  "quota",
  "busy",
  "upstream",
  "timeout",
  "rate_limited",
  "not_configured",
  "invalid_output",
  "unavailable",
]);

type Result = { ok: true; drafts: TaskDraft[]; outcome: ReadOutcome } | { ok: false; code: string };

/**
 * Turns pasted text or a file into draft rows. The assistant reads first;
 * when it cannot (quota gone, model down), or when the person asks for it,
 * the text is read locally: documents through the text-only server action,
 * photos through OCR in the browser, then the rule-based splitter.
 */
export function useTaskReader({ today, language }: { today: IsoDate; language: Language }) {
  const [reading, startReading] = useTransition();
  const [ocr, setOcr] = useState<OcrProgress | null>(null);

  async function readLocally(source: ReadSource, reason: string | null): Promise<Result> {
    const read = await readSourceText(source, setOcr);
    if (!read.ok) return read;
    const drafts = draftTasksLocally(read.text, { today, language });
    return drafts.length ? { ok: true, drafts, outcome: { via: "local", reason } } : { ok: false, code: "local_empty" };
  }

  async function readWithAssistant(source: ReadSource): Promise<Result> {
    const result =
      source.kind === "text"
        ? await draftTasksFromText({ text: source.text, language })
        : await analyzeTaskFile(fileForm(source.file, language));
    if (result.ok) return { ok: true, drafts: result.data, outcome: { via: "assistant", model: result.model } };
    return fallbackCodes.has(result.code) ? readLocally(source, result.code) : result;
  }

  function read(source: ReadSource, options: { local: boolean }, onDone: (result: Result) => void) {
    startReading(async () => {
      onDone(await (options.local ? readLocally(source, null) : readWithAssistant(source)));
    });
  }

  return { read, reading, ocr };
}

/**
 * The plain text of a source without the assistant: pasted text as is,
 * documents through the text-only server action (no quota), photos through
 * OCR in the browser. Also used by the group task composer.
 */
export async function readSourceText(
  source: ReadSource,
  onOcr: (progress: OcrProgress | null) => void,
): Promise<{ ok: true; text: string } | { ok: false; code: string }> {
  if (source.kind === "text") return { ok: true, text: source.text };
  const extracted = isImageFile(source.file) ? { ok: false as const, code: "needs_ocr" } : await extractFileText(source.file);
  if (extracted.ok) return { ok: true, text: extracted.text };
  if (extracted.code !== "needs_ocr") return { ok: false, code: extracted.code };
  try {
    return { ok: true, text: await readImageText(source.file, onOcr) };
  } catch (error) {
    console.error("[assistant] ocr_failed", error);
    return { ok: false, code: "ocr_failed" };
  } finally {
    onOcr(null);
  }
}

export function fileForm(file: File, language: Language) {
  const formData = new FormData();
  formData.set("file", file);
  formData.set("language", language);
  return formData;
}

async function extractFileText(file: File) {
  return extractTaskFileText(fileForm(file, "id"));
}
