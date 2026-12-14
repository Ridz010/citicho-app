import type { MemberDayState } from "./circle";

/**
 * Senggol Teman rules. A nudge is a light reminder, so the limits keep it
 * from turning into pressure or spam. The database enforces the same limits
 * (unique key per friend and day, a trigger for the daily total and for
 * friends who are already done); these checks give the page clear reasons.
 * - one nudge per friend per day;
 * - at most three nudges a day in total;
 * - only to a member who still has to work today: never to someone who is
 *   done or has a day off.
 */
export const nudgesPerDay = 3;
/** Number of preset messages in content.ts; the index is stored with each nudge. */
export const nudgeMessageCount = 6;

export type NudgeBlock = "done" | "resting" | "already" | "daily_limit" | "self";

export function nudgeBlock({
  isMe,
  memberState,
  alreadyNudgedToday,
  sentToday,
}: {
  isMe: boolean;
  memberState: MemberDayState;
  alreadyNudgedToday: boolean;
  sentToday: number;
}): NudgeBlock | null {
  if (isMe) return "self";
  if (memberState === "active") return "done";
  if (memberState === "rest" || memberState === "away") return "resting";
  if (alreadyNudgedToday) return "already";
  if (sentToday >= nudgesPerDay) return "daily_limit";
  return null;
}

/** FNV-1a, mapped to [0, 1). */
function unitHash(text: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) / 0x1_0000_0000;
}

/** A different preset message per friend and day, so nudges do not repeat. */
export function nudgeMessageIndex(seed: string): number {
  return Math.floor(unitHash(seed) * nudgeMessageCount);
}

/** Database errors raised by the nudge trigger, mapped to the same reasons. */
export function nudgeBlockFromError(message: string | undefined): NudgeBlock | null {
  if (!message) return null;
  if (message.includes("nudge_daily_limit")) return "daily_limit";
  if (message.includes("nudge_done")) return "done";
  return null;
}
