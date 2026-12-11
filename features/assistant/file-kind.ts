/**
 * Which assignment files the assistant accepts, decided from the first bytes
 * of the file and its name. The browser's MIME type is only a hint, so it is
 * never trusted on its own.
 */

export const fileLimits = {
  maxBytes: 4 * 1024 * 1024,
  /** Shown in the file picker; the server checks the bytes again. */
  accept: ".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp",
} as const;

export type FileKind = "pdf" | "docx" | "text" | "png" | "jpeg" | "webp";

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((value, index) => bytes[offset + index] === value);

export function detectFileKind(name: string, bytes: Uint8Array): FileKind | null {
  const extension = name.toLowerCase().split(".").pop() ?? "";

  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46])) return "pdf"; // %PDF
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47])) return "png";
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpeg";
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) {
    return "webp"; // RIFF....WEBP
  }
  // A .docx is a zip archive; only accept zips that claim to be .docx.
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) return extension === "docx" ? "docx" : null;

  if ((extension === "txt" || extension === "md") && looksLikeText(bytes)) return "text";
  return null;
}

/** Plain text has no NUL bytes in its first few kilobytes. */
function looksLikeText(bytes: Uint8Array): boolean {
  const sample = bytes.subarray(0, 4096);
  return sample.length > 0 && !sample.includes(0);
}

export const imageMime: Partial<Record<FileKind, string>> = {
  png: "image/png",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

/** Collapse the noise PDF and Word extraction leave behind. */
export function cleanExtractedText(text: string, maxLength: number): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLength);
}
