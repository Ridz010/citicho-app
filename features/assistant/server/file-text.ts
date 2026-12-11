import "server-only";
import { extractText } from "unpdf";
import mammoth from "mammoth";
import { draftLimits } from "../drafts";
import { cleanExtractedText, detectFileKind, fileLimits, imageMime, type FileKind } from "../file-kind";
import type { UserContent } from "./openrouter";

/**
 * Turns an uploaded assignment file into something the model can read. The
 * file lives only in memory for this request: it is never written to disk
 * or to storage.
 */

type FileError = "file_missing" | "file_too_large" | "file_type" | "file_empty" | "file_unreadable";

interface AssignmentFile {
  name: string;
  kind: FileKind;
  bytes: Uint8Array;
}

export type FileReadResult = { ok: true; content: UserContent; kind: string } | { ok: false; code: FileError };

export type FileTextResult =
  | { ok: true; text: string }
  | { ok: false; code: FileError | "needs_ocr" };

/** Size and type checks shared by the AI path and the text-only path. */
async function loadAssignmentFile(file: unknown): Promise<{ ok: true; file: AssignmentFile } | { ok: false; code: FileError }> {
  if (!(file instanceof File) || file.size === 0) return { ok: false, code: "file_missing" };
  if (file.size > fileLimits.maxBytes) return { ok: false, code: "file_too_large" };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectFileKind(file.name, bytes);
  if (!kind) return { ok: false, code: "file_type" };
  return { ok: true, file: { name: file.name, kind, bytes } };
}

/** The text layer of a PDF, Word or text file. Images have none: they need OCR. */
async function documentText({ kind, bytes }: AssignmentFile): Promise<FileTextResult> {
  if (imageMime[kind]) return { ok: false, code: "needs_ocr" };

  let text: string;
  try {
    if (kind === "pdf") {
      text = (await extractText(bytes, { mergePages: true })).text;
    } else if (kind === "docx") {
      text = (await mammoth.extractRawText({ buffer: Buffer.from(bytes) })).value;
    } else {
      text = new TextDecoder("utf-8").decode(bytes);
    }
  } catch (error) {
    console.error("[assistant] file_unreadable", kind, error instanceof Error ? error.message : error);
    return { ok: false, code: "file_unreadable" };
  }

  const cleaned = cleanExtractedText(text, draftLimits.fileTextMaxLength);
  // A scanned PDF has no text layer; ask for a photo instead.
  return cleaned.length < 20 ? { ok: false, code: "file_empty" } : { ok: true, text: cleaned };
}

/** For the model: images go as pictures, documents as their text. */
export async function readAssignmentFile(file: unknown): Promise<FileReadResult> {
  const loaded = await loadAssignmentFile(file);
  if (!loaded.ok) return loaded;
  const { name, kind, bytes } = loaded.file;

  const mime = imageMime[kind];
  if (mime) {
    const url = `data:${mime};base64,${Buffer.from(bytes).toString("base64")}`;
    return {
      ok: true,
      kind,
      content: [
        { type: "text", text: "The image is a photo or screenshot of an assignment. Read it and list the tasks." },
        { type: "image_url", image_url: { url } },
      ],
    };
  }

  const text = await documentText(loaded.file);
  if (!text.ok) return { ok: false, code: text.code === "needs_ocr" ? "file_type" : text.code };
  return { ok: true, kind, content: `File name: ${name}\n\n${text.text}` };
}

/** For reading without the model: only the text, no quota used. */
export async function readAssignmentText(file: unknown): Promise<FileTextResult> {
  const loaded = await loadAssignmentFile(file);
  return loaded.ok ? documentText(loaded.file) : loaded;
}
