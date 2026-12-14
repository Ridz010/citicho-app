import "server-only";
import { insertMessage, listMyMemberships, markDayComplete, type Client } from "./repository";

/**
 * Runs after the planner saved progress (a focus session or a "Selesai
 * dicicil"). For each of the person's groups:
 * - when they turned on automatic progress sharing in that group (off by
 *   default), posts a progress card with the kind of work and its minutes,
 *   never the task's name or notes;
 * - asks the database to mark the group day complete, which it does only
 *   when every member really contributed.
 * Never throws: a social hiccup must not undo or block the planner's save.
 */
export async function afterProgress(
  client: Client,
  userId: string,
  progress: { source: "installment" | "focus"; minutes: number; finished: boolean },
): Promise<void> {
  if (progress.minutes <= 0) return;
  try {
    const memberships = await listMyMemberships(client, userId);
    await Promise.all(
      memberships.map(async (membership) => {
        if (membership.autoShareProgress) {
          await insertMessage(client, {
            groupId: membership.groupId,
            senderId: userId,
            kind: "progress",
            body: "",
            payload: { source: progress.source, minutes: progress.minutes, finished: progress.finished },
          }).catch(() => undefined);
        }
        await markDayComplete(client, membership.groupId).catch(() => undefined);
      }),
    );
  } catch {
    // The collaboration tables may not exist yet; the planner carries on.
  }
}
