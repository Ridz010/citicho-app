import "server-only";
import { extractText } from "unpdf";
import mammoth from "mammoth";
import { draftLimits } from "../drafts";
import { cleanExtractedText, detectFileKind, fileLimits, imageMime } from "../file-kind";
import type { UserContent } from "./openrouter";

/**
 * Turns an uploaded assignment file into something the model can read. The
 * file lives only in memory for this request: it is never written to disk
 * or to storage.
 */

export type FileReadResult =
  | { ok: true; content: UserContent; kind: string }
  | { ok: false; code: "file_missing" | "file_too_large" | "file_type" | "file_empty" | "file_unreadable" };

export async function readAssignmentFile(file: unknown): Promise<FileReadResult> {
  if (!(file instanceof File) || file.size === 0) return { ok: false, code: "file_missing" };
  if (file.size > fileLimits.maxBytes) return { ok: false, code: "file_too_large" };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectFileKind(file.name, bytes);
  if (!kind) return { ok: false, code: "file_type" };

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
  if (cleaned.length < 20) return { ok: false, code: "file_empty" };
  return { ok: true, kind, content: `File name: ${file.name}\n\n${cleaned}` };
}
