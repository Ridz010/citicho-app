/**
 * Tags in the group chat: "@Nama" for one member, "@semua" for everyone.
 *
 * The message text keeps the readable "@Nama"; who was tagged travels as
 * user ids in the payload, so renaming someone never breaks a tag and a tag
 * can only point at a member of the group. The server and the database
 * both cut the list down to current members other than the sender.
 */

export const mentionAllKeyword = { id: "semua", en: "everyone" } as const;

export interface MentionPayload {
  mentions?: string[];
  mention_all?: true;
}

/** Keeps only members of the group, never the sender, without duplicates. */
export function mentionPayload({
  memberIds,
  senderId,
  mentions,
  all,
}: {
  memberIds: readonly string[];
  senderId: string;
  mentions: readonly string[];
  all: boolean;
}): MentionPayload {
  const members = new Set(memberIds);
  const kept = [...new Set(mentions)].filter((id) => id !== senderId && members.has(id)).sort();
  const payload: MentionPayload = {};
  // "@semua" only means something when there is someone else to reach.
  if (all && memberIds.some((id) => id !== senderId)) payload.mention_all = true;
  if (kept.length) payload.mentions = kept;
  return payload;
}

/** Reads a stored payload back; anything malformed counts as no tags. */
export function readMentions(payload: unknown): { all: boolean; ids: string[] } {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return { all: false, ids: [] };
  const record = payload as Record<string, unknown>;
  const ids = Array.isArray(record.mentions) ? record.mentions.filter((item): item is string => typeof item === "string") : [];
  return { all: record.mention_all === true, ids };
}

/**
 * The tags still present in a draft: a tag the writer deleted from the text
 * is dropped, so nobody is notified about words that are no longer there.
 */
export function mentionsInText(
  text: string,
  picked: ReadonlyMap<string, string>,
  allWords: readonly string[],
): { all: boolean; ids: string[] } {
  const lower = text.toLowerCase();
  const all = allWords.some((word) => hasTag(lower, word.toLowerCase()));
  const ids = [...picked].filter(([, name]) => hasTag(lower, name.toLowerCase())).map(([id]) => id);
  return { all, ids };
}

function hasTag(lowerText: string, lowerName: string): boolean {
  const tag = `@${lowerName}`;
  let from = 0;
  for (;;) {
    const at = lowerText.indexOf(tag, from);
    if (at < 0) return false;
    const before = at === 0 ? " " : lowerText[at - 1];
    const after = lowerText[at + tag.length] ?? " ";
    if (!/[\p{L}\p{N}_]/u.test(before) && !/[\p{L}\p{N}_]/u.test(after)) return true;
    from = at + 1;
  }
}

/** Splits a message into plain text and tags, for highlighting. */
export function splitMentions(
  text: string,
  names: readonly string[],
): { text: string; tag: boolean }[] {
  const tags = [...new Set(names.filter(Boolean))].sort((a, b) => b.length - a.length).map((name) => `@${name}`);
  if (tags.length === 0) return [{ text, tag: false }];
  const lower = text.toLowerCase();
  const parts: { text: string; tag: boolean }[] = [];
  let plain = "";
  let index = 0;
  while (index < text.length) {
    const hit = text[index] === "@" ? tags.find((tag) => lower.startsWith(tag.toLowerCase(), index)) : undefined;
    const after = hit ? (text[index + hit.length] ?? " ") : "";
    if (hit && !/[\p{L}\p{N}_]/u.test(after)) {
      if (plain) parts.push({ text: plain, tag: false });
      parts.push({ text: text.slice(index, index + hit.length), tag: true });
      plain = "";
      index += hit.length;
    } else {
      plain += text[index];
      index += 1;
    }
  }
  if (plain) parts.push({ text: plain, tag: false });
  return parts;
}
