import { addDays, type IsoDate } from "@/features/planner/domain/dates";
import type { ContributionRow, GroupMemberInfo } from "./group";
import { memberShares, type GroupTask } from "./group-tasks";

/**
 * Kontribusi anggota: one row per member for the last seven days, made from
 * the same progress rows as the streak (group_contributions) and, when the
 * group tasks are at hand, the parts each member holds and finished.
 *
 * Minutes of a member who keeps their workload private stay hidden (null),
 * except for the caller's own row; their active days are still counted, as
 * the streak already shows them.
 */

export const contributionWindowDays = 7;

export interface ContributionEntry {
  userId: string;
  name: string;
  isMe: boolean;
  /** Net minutes worked in the window; null when hidden. */
  minutes: number | null;
  /** One flag per day of the window, oldest first. */
  days: { date: IsoDate; active: boolean }[];
  activeDays: number;
  /** Null when the tasks are not known on this page. */
  parts: { held: number; done: number; heldMinutes: number; doneMinutes: number } | null;
}

export interface ContributionBoard {
  from: IsoDate;
  to: IsoDate;
  entries: ContributionEntry[];
  /** Largest shared minutes, for scaling bars (at least 1). */
  maxMinutes: number;
  /** Nobody worked in the window and nobody finished a part. */
  empty: boolean;
  hiddenCount: number;
}

export function contributionBoard({
  members,
  contributions,
  today,
  tasks,
}: {
  members: readonly GroupMemberInfo[];
  contributions: readonly ContributionRow[];
  today: IsoDate;
  tasks: Pick<GroupTask, "parts">[] | null;
}): ContributionBoard {
  const from = addDays(today, -(contributionWindowDays - 1));
  const dates = Array.from({ length: contributionWindowDays }, (_, index) => addDays(from, index));
  const shares = tasks ? new Map(memberShares(tasks, members.map((member) => member.userId)).map((share) => [share.userId, share])) : null;

  const entries = members.map((member): ContributionEntry => {
    const rows = contributions.filter((row) => row.userId === member.userId && row.day >= from && row.day <= today);
    const hidden = member.workloadSharing === "private" && !member.isMe;
    const active = new Set(rows.filter((row) => row.contributed).map((row) => row.day));
    const share = shares?.get(member.userId);
    const parts = shares
      ? {
          held: share?.parts ?? 0,
          done: countDoneParts(tasks ?? [], member.userId),
          heldMinutes: share?.heldMinutes ?? 0,
          doneMinutes: share?.doneMinutes ?? 0,
        }
      : null;
    return {
      userId: member.userId,
      name: member.displayName,
      isMe: member.isMe,
      minutes: hidden ? null : Math.max(0, rows.reduce((sum, row) => sum + (row.minutes ?? 0), 0)),
      days: dates.map((date) => ({ date, active: active.has(date) })),
      activeDays: active.size,
      parts,
    };
  });

  // Most work first; hidden members after everyone who shares, then by name.
  entries.sort(
    (a, b) =>
      (b.minutes ?? -1) - (a.minutes ?? -1) ||
      b.activeDays - a.activeDays ||
      (b.parts?.done ?? 0) - (a.parts?.done ?? 0) ||
      a.name.localeCompare(b.name),
  );

  return {
    from,
    to: today,
    entries,
    maxMinutes: Math.max(1, ...entries.map((entry) => entry.minutes ?? 0)),
    empty: entries.every((entry) => (entry.minutes ?? 0) === 0 && entry.activeDays === 0 && (entry.parts?.done ?? 0) === 0),
    hiddenCount: entries.filter((entry) => entry.minutes === null).length,
  };
}

function countDoneParts(tasks: Pick<GroupTask, "parts">[], userId: string): number {
  return tasks.reduce((sum, task) => sum + task.parts.filter((part) => part.assigneeId === userId && part.status === "done").length, 0);
}
