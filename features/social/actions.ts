"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { usernameSchema } from "@/features/auth/domain";
import { addDays, daysBetween } from "@/features/planner/domain/dates";
import { getPlannerSnapshot } from "@/features/planner/server/queries";
import { routes } from "@/lib/routes";
import type { Json } from "@/lib/supabase/database.types";
import { computeGroupStreak } from "./domain/group";
import { buildGroupWrapped, wrappedIsEmpty, wrappedRangeProblem } from "./domain/group-wrapped";
import { mentionPayload } from "./domain/mentions";
import { nudgeBlock, nudgeMessageCount, nudgeMessageIndex, type NudgeBlock } from "./domain/nudge";
import {
  SocialError,
  acceptInvitation,
  addReaction,
  answerFriendRequest,
  createGroup as insertGroup,
  createLinkInvitation,
  deleteFriendship,
  deleteGroup,
  deleteNotifications,
  deleteWrapped,
  findByUsername,
  findFriendship,
  insertFriendRequest,
  insertMessage,
  insertNudge,
  insertRepair,
  insertWrapped,
  inviteFriend,
  listContributions,
  listDirectory,
  listFriendships,
  listGroupMembers,
  listRepairs,
  markNotificationsRead,
  previewLink,
  redeemLink,
  removeMember,
  removeReaction,
  savePreferences,
  searchPeople,
  setInvitationStatus,
  setRole,
  setUsername,
  updateGroup,
  updateMySharing,
  type PersonRef,
} from "./server/repository";
import {
  directoryExclusions,
  directoryPageSize,
  getGroupSnapshot,
  getSocialContext,
  loadChatPage,
  loadNotifications,
  type ChatPage,
  type NotificationFeed,
} from "./server/queries";
import { getGroupWorkload } from "./server/workload";

/**
 * Every social change. Each one re-reads what it needs on the server and
 * validates its input here; the database checks membership, roles, tokens,
 * limits and privacy again (RLS, triggers, security-definer functions), so
 * nothing relies on the page alone.
 */
export type SocialResult<Data = void> = { ok: true; data?: Data } | { ok: false; code: string };

const id = z.uuid();
const sharing = z.enum(["private", "basic", "detailed"]);
const groupName = z.string().trim().min(1, "required").max(40, "too_long");
const groupDescription = z.string().trim().max(200, "too_long");
const messageBody = z.string().trim().min(1, "required").max(2000, "too_long");
const reactionEmoji = z.enum(["👍", "🔥", "💪", "🎉", "❤️", "😂"]);
/** Link tokens are 32 random bytes, base64url. */
const token = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

function refresh() {
  revalidatePath(routes.dashboard, "layout");
}

function failure(error: unknown): { ok: false; code: string } {
  return { ok: false, code: error instanceof SocialError ? error.code : "save_failed" };
}

function hashToken(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

async function run<Data>(work: () => Promise<Data>): Promise<SocialResult<Data>> {
  try {
    const data = await work();
    refresh();
    return { ok: true, data };
  } catch (error) {
    return failure(error);
  }
}

// ---------------------------------------------------------------------------
// Friends
// ---------------------------------------------------------------------------

export async function searchUsers(input: { query: string }): Promise<SocialResult<PersonRef[]>> {
  const query = z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^@?[a-z0-9_]{2,20}$/)
    .safeParse(input.query);
  if (!query.success) return { ok: true, data: [] };
  const { user, supabase } = await getSocialContext();
  try {
    return { ok: true, data: await searchPeople(supabase, user.id, query.data.replace(/^@/, "")) };
  } catch (error) {
    return failure(error);
  }
}

/** Next page of the people list for adding friends; friends and open requests are left out. */
export async function browseUsers(input: { offset: number }): Promise<SocialResult<{ people: PersonRef[]; hasMore: boolean }>> {
  const parsed = z.object({ offset: z.number().int().min(0).max(5000) }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { user, supabase } = await getSocialContext();
  try {
    const friendships = await listFriendships(supabase, user.id);
    return {
      ok: true,
      data: await listDirectory(supabase, user.id, directoryExclusions(friendships, user.id), {
        offset: parsed.data.offset,
        limit: directoryPageSize,
      }),
    };
  } catch (error) {
    return failure(error);
  }
}

/**
 * Sends a friend request by username. If that person already asked, this
 * accepts their request instead; a declined request may be sent again.
 */
export async function sendFriendRequest(input: { username: string }): Promise<SocialResult<{ state: "sent" | "accepted" }>> {
  const parsed = usernameSchema.safeParse(String(input.username ?? "").replace(/^@/, "").toLowerCase());
  if (!parsed.success) return { ok: false, code: "invalid_username" };
  const { user, supabase } = await getSocialContext();
  return run(async () => {
    const person = await findByUsername(supabase, parsed.data);
    if (!person) throw new SocialError("not_found");
    if (person.id === user.id) throw new SocialError("forbidden");
    const existing = await findFriendship(supabase, user.id, person.id);
    if (existing?.status === "accepted") throw new SocialError("duplicate");
    if (existing?.status === "pending") {
      if (existing.addresseeId === user.id) {
        await answerFriendRequest(supabase, user.id, existing.id, true);
        return { state: "accepted" as const };
      }
      throw new SocialError("duplicate");
    }
    if (existing?.status === "declined") await deleteFriendship(supabase, existing.id);
    await insertFriendRequest(supabase, person.id);
    return { state: "sent" as const };
  });
}

export async function respondFriendRequest(input: { id: string; accept: boolean }): Promise<SocialResult> {
  const parsed = z.object({ id, accept: z.boolean() }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { user, supabase } = await getSocialContext();
  return run(() => answerFriendRequest(supabase, user.id, parsed.data.id, parsed.data.accept));
}

/** Unfriends, or cancels a request the person sent. */
export async function removeFriendship(input: { id: string }): Promise<SocialResult> {
  const parsed = id.safeParse(input.id);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  return run(() => deleteFriendship(supabase, parsed.data));
}

export async function changeUsername(input: { username: string }): Promise<SocialResult> {
  const parsed = usernameSchema.safeParse(String(input.username ?? "").toLowerCase());
  if (!parsed.success) return { ok: false, code: "invalid_username" };
  const { user, supabase } = await getSocialContext();
  // The demo accounts keep their usernames, so the login page stays right.
  if (user.isDemo) return { ok: false, code: "demo_locked" };
  return run(() => setUsername(supabase, user.id, parsed.data));
}

// ---------------------------------------------------------------------------
// Groups
// ---------------------------------------------------------------------------

export async function createGroup(input: { name: string; description: string }): Promise<SocialResult<{ id: string }>> {
  const parsed = z.object({ name: groupName, description: groupDescription }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  return run(async () => ({ id: await insertGroup(supabase, parsed.data.name, parsed.data.description) }));
}

export async function renameGroup(input: { groupId: string; name: string; description: string }): Promise<SocialResult> {
  const parsed = z.object({ groupId: id, name: groupName, description: groupDescription }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  return run(() => updateGroup(supabase, parsed.data.groupId, { name: parsed.data.name, description: parsed.data.description }));
}

export async function removeGroup(input: { groupId: string }): Promise<SocialResult> {
  const parsed = id.safeParse(input.groupId);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  return run(() => deleteGroup(supabase, parsed.data));
}

/** What this member shares with the group, and whether progress cards are posted. Off and private by default. */
export async function saveMySharing(input: {
  groupId: string;
  workloadSharing: string;
  autoShareProgress: boolean;
}): Promise<SocialResult> {
  const parsed = z
    .object({ groupId: id, workloadSharing: sharing, autoShareProgress: z.boolean() })
    .safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { user, supabase } = await getSocialContext();
  return run(() =>
    updateMySharing(supabase, parsed.data.groupId, user.id, {
      workload_sharing: parsed.data.workloadSharing,
      auto_share_progress: parsed.data.autoShareProgress,
    }),
  );
}

export async function changeMemberRole(input: { groupId: string; userId: string; role: string }): Promise<SocialResult> {
  const parsed = z.object({ groupId: id, userId: id, role: z.enum(["owner", "member"]) }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  return run(() => setRole(supabase, parsed.data.groupId, parsed.data.userId, parsed.data.role));
}

export async function removeGroupMember(input: { groupId: string; userId: string }): Promise<SocialResult> {
  const parsed = z.object({ groupId: id, userId: id }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { user, supabase } = await getSocialContext();
  if (parsed.data.userId === user.id) return { ok: false, code: "invalid_input" };
  return run(() => removeMember(supabase, parsed.data.groupId, parsed.data.userId));
}

/** Leaves a group. The last member leaving deletes it; the last owner must hand over first. */
export async function leaveGroup(input: { groupId: string }): Promise<SocialResult> {
  const parsed = id.safeParse(input.groupId);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { user, supabase } = await getSocialContext();
  return run(async () => {
    const members = await listGroupMembers(supabase, parsed.data, user.id);
    if (!members.some((member) => member.isMe)) throw new SocialError("not_member");
    if (members.length === 1) await deleteGroup(supabase, parsed.data);
    else await removeMember(supabase, parsed.data, user.id);
  });
}

// ---------------------------------------------------------------------------
// Invitations
// ---------------------------------------------------------------------------

export async function inviteFriendToGroup(input: { groupId: string; userId: string }): Promise<SocialResult> {
  const parsed = z.object({ groupId: id, userId: id }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  return run(() => inviteFriend(supabase, parsed.data.groupId, parsed.data.userId));
}

/**
 * A link for someone who may not have an account yet. The token is shown
 * once; only its SHA-256 hash is stored. Owners only (checked by RLS).
 */
export async function createInviteLink(input: { groupId: string }): Promise<SocialResult<{ token: string }>> {
  const parsed = id.safeParse(input.groupId);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  const value = randomBytes(32).toString("base64url");
  return run(async () => {
    await createLinkInvitation(supabase, parsed.data, hashToken(value));
    return { token: value };
  });
}

export async function revokeInvitation(input: { id: string }): Promise<SocialResult> {
  const parsed = id.safeParse(input.id);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  return run(() => setInvitationStatus(supabase, parsed.data, "revoked"));
}

export async function respondGroupInvitation(input: {
  id: string;
  accept: boolean;
  workloadSharing?: string;
}): Promise<SocialResult<{ groupId?: string }>> {
  const parsed = z
    .object({ id, accept: z.boolean(), workloadSharing: sharing.default("private") })
    .safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  return run(async () => {
    if (!parsed.data.accept) {
      await setInvitationStatus(supabase, parsed.data.id, "declined");
      return {};
    }
    return { groupId: await acceptInvitation(supabase, parsed.data.id, parsed.data.workloadSharing) };
  });
}

export async function previewInviteLink(input: { token: string }) {
  const parsed = token.safeParse(input.token);
  if (!parsed.success) return null;
  const { supabase } = await getSocialContext();
  try {
    return await previewLink(supabase, hashToken(parsed.data));
  } catch {
    return null;
  }
}

export async function joinWithLink(input: { token: string; workloadSharing: string }): Promise<SocialResult<{ groupId: string }>> {
  const parsed = z.object({ token, workloadSharing: sharing }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "invite_not_found" };
  const { supabase } = await getSocialContext();
  return run(async () => ({
    groupId: await redeemLink(supabase, hashToken(parsed.data.token), parsed.data.workloadSharing),
  }));
}

// ---------------------------------------------------------------------------
// Chat
// ---------------------------------------------------------------------------

/**
 * Sends a chat message. Tags (`mentions`, or `mentionAll` for "@semua")
 * are kept only for people who are members of this group and not the
 * sender; the database checks the same again before storing the message.
 */
export async function sendMessage(input: {
  groupId: string;
  body: string;
  replyTo?: string | null;
  announcement?: boolean;
  mentions?: string[];
  mentionAll?: boolean;
}): Promise<SocialResult<{ id: string; payload: Json }>> {
  const parsed = z
    .object({
      groupId: id,
      body: messageBody,
      replyTo: id.nullish(),
      announcement: z.boolean().default(false),
      mentions: z.array(id).max(50).default([]),
      mentionAll: z.boolean().default(false),
    })
    .safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { user, supabase } = await getSocialContext();
  try {
    let payload: Json = {};
    if (parsed.data.mentionAll || parsed.data.mentions.length) {
      const snapshot = await getGroupSnapshot(parsed.data.groupId);
      if (snapshot.status !== "ok") return { ok: false, code: "not_member" };
      payload = { ...mentionPayload({
        memberIds: snapshot.data.members.map((member) => member.userId),
        senderId: user.id,
        mentions: parsed.data.mentions,
        all: parsed.data.mentionAll,
      }) };
    }
    const messageId = await insertMessage(supabase, {
      groupId: parsed.data.groupId,
      senderId: user.id,
      kind: parsed.data.announcement ? "announcement" : "text",
      body: parsed.data.body,
      replyTo: parsed.data.replyTo ?? null,
      payload,
    });
    // The chat updates live; no page refresh needed.
    return { ok: true, data: { id: messageId, payload } };
  } catch (error) {
    return failure(error);
  }
}

/**
 * Shares one progress card by hand: today's minutes, or a personal-streak
 * milestone. Only numbers the person already sees, never task names.
 */
export async function shareProgressCard(input: {
  groupId: string;
  kind: "today" | "streak";
  note?: string;
}): Promise<SocialResult> {
  const parsed = z
    .object({ groupId: id, kind: z.enum(["today", "streak"]), note: z.string().trim().max(280).default("") })
    .safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { user, supabase, today } = await getSocialContext();
  const planner = await getPlannerSnapshot();
  const todayEntries = planner.progress.filter((entry) => entry.loggedOn === today);
  const minutes = Math.max(0, todayEntries.reduce((sum, entry) => sum + entry.minutes, 0));
  // Nothing to celebrate yet: no card with "0 jam" or a streak of 0.
  if (parsed.data.kind === "today" ? minutes <= 0 : planner.streak.current <= 0) {
    return { ok: false, code: "nothing_to_share" };
  }
  const payload =
    parsed.data.kind === "today"
      ? {
          source: "summary",
          minutes,
          sessions: todayEntries.filter((entry) => entry.source === "focus" && entry.minutes > 0).length,
        }
      : { source: "achievement", streak: planner.streak.current, best: planner.streak.longest };
  try {
    await insertMessage(supabase, {
      groupId: parsed.data.groupId,
      senderId: user.id,
      kind: "progress",
      body: parsed.data.note,
      payload,
    });
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function toggleReaction(input: {
  groupId: string;
  messageId: string;
  emoji: string;
  on: boolean;
}): Promise<SocialResult> {
  const parsed = z
    .object({ groupId: id, messageId: id, emoji: reactionEmoji, on: z.boolean() })
    .safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { user, supabase } = await getSocialContext();
  try {
    if (parsed.data.on) await addReaction(supabase, parsed.data.groupId, parsed.data.messageId, parsed.data.emoji);
    else await removeReaction(supabase, user.id, parsed.data.messageId, parsed.data.emoji);
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

/** Older messages (scrolling up), or the latest page after a reconnect. */
export async function loadMessages(input: { groupId: string; before?: string }): Promise<SocialResult<ChatPage>> {
  const parsed = z.object({ groupId: id, before: z.iso.datetime({ offset: true }).optional() }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  try {
    return { ok: true, data: await loadChatPage(supabase, parsed.data.groupId, parsed.data.before) };
  } catch (error) {
    return failure(error);
  }
}

// ---------------------------------------------------------------------------
// Streak: Senggol Teman and the penyelamat
// ---------------------------------------------------------------------------

export async function nudgeMember(input: { groupId: string; userId: string }): Promise<SocialResult> {
  const parsed = z.object({ groupId: id, userId: id }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const snapshot = await getGroupSnapshot(parsed.data.groupId);
  if (snapshot.status !== "ok") return { ok: false, code: "not_member" };
  const { me, memberToday, nudges, today } = snapshot.data;
  const target = snapshot.data.members.find((member) => member.userId === parsed.data.userId);
  if (!target) return { ok: false, code: "not_member" };

  const block: NudgeBlock | null = nudgeBlock({
    isMe: target.userId === me.userId,
    memberState: memberToday[target.userId]?.state ?? "pending",
    alreadyNudgedToday: nudges.nudgedToday.includes(target.userId),
    sentToday: nudges.sentToday,
  });
  if (block) return { ok: false, code: `nudge_${block}` };

  const { supabase } = await getSocialContext();
  try {
    await insertNudge(supabase, {
      groupId: parsed.data.groupId,
      recipientId: target.userId,
      messageIndex: nudgeMessageIndex(`${me.userId}:${target.userId}:${today}`) % nudgeMessageCount,
      sentOn: today,
    });
    refresh();
    return { ok: true };
  } catch (error) {
    if (error instanceof SocialError) {
      if (error.code === "duplicate") return { ok: false, code: "nudge_already" };
      if (error.code === "nudge_daily_limit") return { ok: false, code: "nudge_daily_limit" };
      if (error.code === "nudge_done") return { ok: false, code: "nudge_done" };
    }
    return failure(error);
  }
}

/** Uses one penyelamat on the missed day the rules allow, worked out here again. */
export async function repairGroupStreak(input: { groupId: string }): Promise<SocialResult> {
  const parsed = id.safeParse(input.groupId);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const snapshot = await getGroupSnapshot(parsed.data);
  if (snapshot.status !== "ok") return { ok: false, code: "not_member" };
  const day = snapshot.data.streak?.repairable;
  if (!day) return { ok: false, code: "nothing_to_repair" };
  const { user, supabase } = await getSocialContext();
  return run(() => insertRepair(supabase, parsed.data, day, user.id));
}

// ---------------------------------------------------------------------------
// Wrapped Bersama
// ---------------------------------------------------------------------------

export async function createGroupWrapped(input: {
  groupId: string;
  from: string;
  to: string;
}): Promise<SocialResult<{ id: string }>> {
  const parsed = z.object({ groupId: id, from: z.iso.date(), to: z.iso.date() }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const snapshot = await getGroupSnapshot(parsed.data.groupId);
  if (snapshot.status !== "ok") return { ok: false, code: "not_member" };
  const { today, group, members } = snapshot.data;
  const problem = wrappedRangeProblem(parsed.data.from, parsed.data.to, today);
  if (problem) return { ok: false, code: `range_${problem}` };
  // The contribution history the database serves reaches back one year.
  if (daysBetween(parsed.data.from, today) > 365) return { ok: false, code: "range_too_old" };

  const { user, supabase } = await getSocialContext();
  try {
    // Streak history from the start of the range, so runs inside it are complete.
    const historyStart = parsed.data.from < addDays(today, -55) ? parsed.data.from : addDays(today, -55);
    const [contributions, repairs, workload] = await Promise.all([
      listContributions(supabase, group.id, historyStart, today),
      listRepairs(supabase, group.id),
      getGroupWorkload(group.id),
    ]);
    const historyDays = daysBetween(historyStart, today) + 1;
    const streak = computeGroupStreak({ members, contributions, today, repairs, historyDays, shownDays: historyDays });
    const data = buildGroupWrapped({
      groupName: group.name,
      from: parsed.data.from,
      to: parsed.data.to,
      today,
      members,
      contributions,
      streak,
      distribution: workload.status === "ok" ? (workload.data.distribution[0] ?? null) : null,
    });
    if (wrappedIsEmpty(data)) return { ok: false, code: "nothing_to_wrap" };
    const wrappedId = await insertWrapped(supabase, {
      groupId: group.id,
      userId: user.id,
      from: parsed.data.from,
      to: parsed.data.to,
      data: JSON.parse(JSON.stringify(data)),
    });
    refresh();
    return { ok: true, data: { id: wrappedId } };
  } catch (error) {
    return failure(error);
  }
}

export async function removeGroupWrapped(input: { id: string }): Promise<SocialResult> {
  const parsed = id.safeParse(input.id);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { supabase } = await getSocialContext();
  return run(() => deleteWrapped(supabase, parsed.data));
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

export async function fetchNotifications(): Promise<SocialResult<NotificationFeed>> {
  const { user, supabase } = await getSocialContext();
  try {
    return { ok: true, data: await loadNotifications(supabase, user.id) };
  } catch (error) {
    return failure(error);
  }
}

export async function readNotifications(input: { ids?: string[] }): Promise<SocialResult> {
  const parsed = z.object({ ids: z.array(id).max(100).optional() }).safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { user, supabase } = await getSocialContext();
  try {
    await markNotificationsRead(supabase, user.id, parsed.data.ids);
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

/** Clears notifications: some by id, every read one, or all. Only the caller's own. */
export async function removeNotifications(input: {
  ids?: string[];
  scope?: "read" | "all";
}): Promise<SocialResult<{ removed: number }>> {
  const parsed = z
    .object({ ids: z.array(id).min(1).max(100).optional(), scope: z.enum(["read", "all"]).optional() })
    .refine((value) => (value.ids ? !value.scope : Boolean(value.scope)))
    .safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { user, supabase } = await getSocialContext();
  try {
    const removed = await deleteNotifications(supabase, user.id, parsed.data.ids ? { ids: parsed.data.ids } : parsed.data.scope!);
    return { ok: true, data: { removed } };
  } catch (error) {
    return failure(error);
  }
}

export async function saveNotificationPreferences(input: {
  friendRequests: boolean;
  invitations: boolean;
  chat: boolean;
  progress: boolean;
  streak: boolean;
  nudges: boolean;
  tasks: boolean;
}): Promise<SocialResult> {
  const flag = z.boolean();
  const parsed = z
    .object({ friendRequests: flag, invitations: flag, chat: flag, progress: flag, streak: flag, nudges: flag, tasks: flag })
    .safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid_input" };
  const { user, supabase } = await getSocialContext();
  return run(() => savePreferences(supabase, user.id, parsed.data));
}
