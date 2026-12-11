/**
 * Reads the text in a photo of an assignment, in the browser, with
 * tesseract.js. Used when the assistant cannot read the photo itself. The
 * library, its WebAssembly core and the Indonesian and English language
 * data are fetched the first time (a few megabytes from the jsDelivr CDN)
 * and cached by the browser afterwards. The photo never leaves the device.
 */

export interface OcrProgress {
  phase: "loading" | "reading";
  /** 0 to 1 within the phase. */
  progress: number;
}

const languages = ["ind", "eng"];

export async function readImageText(image: File, onProgress: (progress: OcrProgress) => void): Promise<string> {
  // Loaded on demand, so pages that never read a photo do not ship it.
  const { createWorker } = await import("tesseract.js");
  onProgress({ phase: "loading", progress: 0 });
  const worker = await createWorker(languages, undefined, {
    logger: (message) => {
      const reading = message.status === "recognizing text";
      onProgress({ phase: reading ? "reading" : "loading", progress: reading ? message.progress : 0 });
    },
  });
  try {
    const { data } = await worker.recognize(image);
    return data.text;
  } finally {
    await worker.terminate();
  }
}

export function isImageFile(file: File): boolean {
  return /^image\/(png|jpeg|webp)$/.test(file.type) || /\.(png|jpe?g|webp)$/i.test(file.name);
}
