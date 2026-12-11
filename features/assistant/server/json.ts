/**
 * Free models do not always honour the JSON schema strictly: some wrap the
 * object in a Markdown fence or add a sentence around it. Take the outermost
 * object and let the caller's schema decide whether it is usable.
 */
export function extractJson(content: string): unknown {
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("no JSON object in reply");
  return JSON.parse(content.slice(start, end + 1));
}
