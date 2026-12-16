import "server-only";
import type { IsoDate, IsoWeekday } from "@/features/planner/domain/dates";
import type { createSupabaseServerClient } from "@/lib/supabase/server";
import type { GroupTaskPartStatus, Json, MessageKind, NotificationKind } from "@/lib/supabase/database.types";
import type { ContributionRow, GroupMemberInfo, GroupRole, SharingLevel } from "../domain/group";

/**
 * Every social query. The client is bound to the signed-in user's session, so
 * Row Level Security and the security-definer functions in the
 * collaboration migration decide what comes back: a group the caller does not
 * belong to simply returns nothing.
 */
export type Client = Awaited<ReturnType<typeof createSupabaseServerClient>>;

export type SocialErrorCode =
  | "unavailable"
  | "not_found"
  | "forbidden"
  | "duplicate"
  | "save_failed"
  | "last_owner"
  | "group_full"
  | "too_many_groups"
  | "invite_not_found"
  | "invite_used"
  | "invite_expired"
  | "invite_revoked"
  | "not_member"
  | "not_owner"
  | "nudge_daily_limit"
  | "nudge_done"
  | "reply_elsewhere"
  | "due_in_past"
  | "due_too_far"
  | "parts_count"
  | "too_many_tasks"
  | "task_forbidden"
  | "task_overdue"
  | "part_taken"
  | "part_done"
  | "part_open"
  | "last_part"
  | "not_assignee";

const raisedCodes: SocialErrorCode[] = [
  "last_owner",
  "group_full",
  "too_many_groups",
  "invite_not_found",
  "invite_used",
  "invite_expired",
  "invite_revoked",
  "not_member",
  "not_owner",
  "nudge_daily_limit",
  "nudge_done",
  "reply_elsewhere",
  "due_in_past",
  "due_too_far",
  "parts_count",
  "too_many_tasks",
  "task_forbidden",
  "task_overdue",
  "part_taken",
  "part_done",
  "part_open",
  "last_part",
  "not_assignee",
  // Last: "invite_not_found" above also contains it.
  "not_found",
];

export class SocialError extends Error {
  constructor(
    readonly code: SocialErrorCode,
    cause?: unknown,
  ) {
    super(code, { cause });
  }
}

/** Maps a PostgREST error to a code the page can explain. */
export function toSocialError(error: { code?: string; message?: string } | null | undefined): SocialError {
  const code = error?.code ?? "";
  const message = error?.message ?? "";
  // The collaboration migration has not been run yet.
  if (code === "42P01" || code === "PGRST205" || code === "PGRST202" || code === "42883") {
    return new SocialError("unavailable", error);
  }
  const raised = raisedCodes.find((item) => message.includes(item));
  if (raised) return new SocialError(raised, error);
  if (code === "23505") return new SocialError("duplicate", error);
  if (code === "42501" || code === "PGRST301") return new SocialError("forbidden", error);
  return new SocialError("save_failed", error);
}

function check<T>(result: { data: T; error: { code?: string; message?: string } | null }): NonNullable<T> {
  if (result.error) throw toSocialError(result.error);
  return (result.data ?? []) as NonNullable<T>;
}

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------

export interface PersonRef {
  id: string;
  username: string;
  displayName: string;
}

export async function listPeople(client: Client, ids: readonly string[]): Promise<Map<string, PersonRef>> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return new Map();
  const rows = check(
    await client.from("public_profiles").select("id, username, display_name").in("id", unique),
  );
  return new Map(rows.map((row) => [row.id, { id: row.id, username: row.username, displayName: row.display_name }]));
}

export async function getPerson(client: Client, id: string): Promise<PersonRef | null> {
  return (await listPeople(client, [id])).get(id) ?? null;
}

/** Exact username first, then names that start with the query. Never the caller. */
export async function searchPeople(client: Client, userId: string, query: string): Promise<PersonRef[]> {
  const safe = query.replace(/[%_\\]/g, (match) => `\\${match}`);
  const rows = check(
    await client
      .from("public_profiles")
      .select("id, username, display_name")
      .ilike("username", `${safe}%`)
      .neq("id", userId)
      .order("username", { ascending: true })
      .limit(8),
  );
  return rows.map((row) => ({ id: row.id, username: row.username, displayName: row.display_name }));
}

/**
 * People to pick from when adding friends: newest accounts first, without
 * the caller and without anyone in `exclude` (friends, open requests).
 * Only the public profile (username and display name) is read.
 */
export async function listDirectory(
  client: Client,
  userId: string,
  exclude: readonly string[],
  page: { offset: number; limit: number },
): Promise<{ people: PersonRef[]; hasMore: boolean }> {
  const skip = [...new Set([userId, ...exclude])].filter((id) => /^[0-9a-f-]{36}$/i.test(id));
  const rows = check(
    await client
      .from("public_profiles")
      .select("id, username, display_name")
      .not("id", "in", `(${skip.join(",")})`)
      .order("created_at", { ascending: false })
      .order("username", { ascending: true })
      .range(page.offset, page.offset + page.limit),
  );
  return {
    people: rows.slice(0, page.limit).map((row) => ({ id: row.id, username: row.username, displayName: row.display_name })),
    hasMore: rows.length > page.limit,
  };
}

export async function findByUsername(client: Client, username: string): Promise<PersonRef | null> {
  const row = check(
    await client.from("public_profiles").select("id, username, display_name").eq("username", username).maybeSingle(),
  );
  return row && "id" in row ? { id: row.id, username: row.username, displayName: row.display_name } : null;
}

export async function setUsername(client: Client, userId: string, username: string): Promise<void> {
  const { error } = await client.from("public_profiles").update({ username }).eq("id", userId);
  if (error) throw toSocialError(error);
}

// ---------------------------------------------------------------------------
// Friendships
// ---------------------------------------------------------------------------

export interface FriendshipRow {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
  respondedAt: string | null;
}

export async function listFriendships(client: Client, userId: string): Promise<FriendshipRow[]> {
  const rows = check(
    await client
      .from("friendships")
      .select("id, requester_id, addressee_id, status, created_at, responded_at")
      .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)
      .order("created_at", { ascending: false })
      .limit(500),
  );
  return rows.map((row) => ({
    id: row.id,
    requesterId: row.requester_id,
    addresseeId: row.addressee_id,
    status: row.status,
    createdAt: row.created_at,
    respondedAt: row.responded_at,
  }));
}

export async function findFriendship(client: Client, a: string, b: string): Promise<FriendshipRow | null> {
  const rows = check(
    await client
      .from("friendships")
      .select("id, requester_id, addressee_id, status, created_at, responded_at")
      .or(`and(requester_id.eq.${a},addressee_id.eq.${b}),and(requester_id.eq.${b},addressee_id.eq.${a})`)
      .limit(1),
  );
  const row = rows[0];
  return row
    ? {
        id: row.id,
        requesterId: row.requester_id,
        addresseeId: row.addressee_id,
        status: row.status,
        createdAt: row.created_at,
        respondedAt: row.responded_at,
      }
    : null;
}

export async function insertFriendRequest(client: Client, addresseeId: string): Promise<void> {
  const { error } = await client.from("friendships").insert({ addressee_id: addresseeId });
  if (error) throw toSocialError(error);
}

export async function answerFriendRequest(
  client: Client,
  userId: string,
  friendshipId: string,
  accept: boolean,
): Promise<void> {
  const { data, error } = await client
    .from("friendships")
    .update({ status: accept ? "accepted" : "declined", responded_at: new Date().toISOString() })
    .eq("id", friendshipId)
    .eq("addressee_id", userId)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();
  if (error) throw toSocialError(error);
  if (!data) throw new SocialError("not_found");
}

export async function deleteFriendship(client: Client, friendshipId: string): Promise<void> {
  const { data, error } = await client.from("friendships").delete().eq("id", friendshipId).select("id");
  if (error) throw toSocialError(error);
  if (!data?.length) throw new SocialError("not_found");
}

// ---------------------------------------------------------------------------
// Groups
// ---------------------------------------------------------------------------

export interface GroupRow {
  id: string;
  name: string;
  description: string;
  createdBy: string | null;
  createdAt: string;
}

export interface MembershipRow {
  groupId: string;
  userId: string;
  role: GroupRole;
  joinedOn: IsoDate;
  joinedAt: string;
  workloadSharing: SharingLevel;
  autoShareProgress: boolean;
}

const memberColumns = "group_id, user_id, role, joined_on, joined_at, workload_sharing, auto_share_progress";

function toMembership(row: {
  group_id: string;
  user_id: string;
  role: GroupRole;
  joined_on: string;
  joined_at: string;
  workload_sharing: SharingLevel;
  auto_share_progress: boolean;
}): MembershipRow {
  return {
    groupId: row.group_id,
    userId: row.user_id,
    role: row.role,
    joinedOn: row.joined_on,
    joinedAt: row.joined_at,
    workloadSharing: row.workload_sharing,
    autoShareProgress: row.auto_share_progress,
  };
}

export async function listMyMemberships(client: Client, userId: string): Promise<MembershipRow[]> {
  const rows = check(
    await client.from("group_members").select(memberColumns).eq("user_id", userId).order("joined_at"),
  );
  return rows.map(toMembership);
}

export async function listGroups(client: Client, ids: readonly string[]): Promise<GroupRow[]> {
  if (ids.length === 0) return [];
  const rows = check(
    await client.from("groups").select("id, name, description, created_by, created_at").in("id", [...ids]),
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    createdBy: row.created_by,
    createdAt: row.created_at,
  }));
}

export async function getGroup(client: Client, groupId: string): Promise<GroupRow | null> {
  return (await listGroups(client, [groupId]))[0] ?? null;
}

export async function listGroupMemberships(client: Client, groupIds: readonly string[]): Promise<MembershipRow[]> {
  if (groupIds.length === 0) return [];
  const rows = check(
    await client.from("group_members").select(memberColumns).in("group_id", [...groupIds]).order("joined_at"),
  );
  return rows.map(toMembership);
}

export async function listCalendars(
  client: Client,
  groupId: string,
): Promise<Map<string, { workDays: IsoWeekday[]; timeZone: string }>> {
  const rows = check(await client.rpc("group_member_calendars", { p_group: groupId }));
  return new Map(
    rows.map((row) => [
      row.user_id,
      { workDays: (row.work_days ?? []).filter((day): day is IsoWeekday => day >= 1 && day <= 7), timeZone: row.time_zone },
    ]),
  );
}

/** Members with their public names and work days, oldest member first. */
export async function listGroupMembers(client: Client, groupId: string, userId: string): Promise<GroupMemberInfo[]> {
  const [memberships, calendars] = await Promise.all([
    listGroupMemberships(client, [groupId]),
    listCalendars(client, groupId),
  ]);
  const people = await listPeople(
    client,
    memberships.map((member) => member.userId),
  );
  return memberships.map((member) => {
    const person = people.get(member.userId);
    return {
      userId: member.userId,
      username: person?.username ?? "",
      displayName: person?.displayName ?? "",
      role: member.role,
      joinedOn: member.joinedOn,
      workloadSharing: member.workloadSharing,
      autoShareProgress: member.autoShareProgress,
      workDays: calendars.get(member.userId)?.workDays ?? [1, 2, 3, 4, 5],
      isMe: member.userId === userId,
    };
  });
}

export async function listContributions(
  client: Client,
  groupId: string,
  from: IsoDate,
  to: IsoDate,
): Promise<ContributionRow[]> {
  const rows = check(await client.rpc("group_contributions", { p_group: groupId, p_from: from, p_to: to }));
  return rows.map((row) => ({
    userId: row.user_id,
    day: row.day,
    contributed: row.contributed,
    minutes: row.minutes,
    focusMinutes: row.focus_minutes,
    focusSessions: row.focus_sessions,
    installments: row.installments,
  }));
}

export async function listRepairs(client: Client, groupId: string): Promise<IsoDate[]> {
  const rows = check(
    await client.from("group_streak_repairs").select("repaired_on").eq("group_id", groupId).order("repaired_on"),
  );
  return rows.map((row) => row.repaired_on);
}

export async function createGroup(client: Client, name: string, description: string): Promise<string> {
  const { data, error } = await client.rpc("create_group", { p_name: name, p_description: description });
  if (error) throw toSocialError(error);
  return data;
}

export async function updateGroup(client: Client, groupId: string, patch: { name: string; description: string }) {
  const { data, error } = await client.from("groups").update(patch).eq("id", groupId).select("id");
  if (error) throw toSocialError(error);
  if (!data?.length) throw new SocialError("forbidden");
}

export async function deleteGroup(client: Client, groupId: string) {
  const { data, error } = await client.from("groups").delete().eq("id", groupId).select("id");
  if (error) throw toSocialError(error);
  if (!data?.length) throw new SocialError("forbidden");
}

export async function updateMySharing(
  client: Client,
  groupId: string,
  userId: string,
  patch: { workload_sharing?: SharingLevel; auto_share_progress?: boolean },
) {
  const { data, error } = await client
    .from("group_members")
    .update(patch)
    .eq("group_id", groupId)
    .eq("user_id", userId)
    .select("group_id");
  if (error) throw toSocialError(error);
  if (!data?.length) throw new SocialError("not_member");
}

export async function setRole(client: Client, groupId: string, userId: string, role: GroupRole) {
  const { error } = await client.rpc("set_member_role", { p_group: groupId, p_user: userId, p_role: role });
  if (error) throw toSocialError(error);
}

export async function removeMember(client: Client, groupId: string, userId: string) {
  const { data, error } = await client
    .from("group_members")
    .delete()
    .eq("group_id", groupId)
    .eq("user_id", userId)
    .select("user_id");
  if (error) throw toSocialError(error);
  if (!data?.length) throw new SocialError("forbidden");
}

// ---------------------------------------------------------------------------
// Invitations
// ---------------------------------------------------------------------------

export interface InvitationRow {
  id: string;
  groupId: string;
  inviterId: string;
  inviteeId: string | null;
  isLink: boolean;
  status: "pending" | "accepted" | "declined" | "revoked";
  expiresAt: string;
  uses: number;
  createdAt: string;
}

export async function listGroupInvitations(client: Client, groupId: string): Promise<InvitationRow[]> {
  const rows = check(
    await client
      .from("group_invitations")
      .select("id, group_id, inviter_id, invitee_id, token_hash, status, expires_at, uses, created_at")
      .eq("group_id", groupId)
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(50),
  );
  return rows.map((row) => ({
    id: row.id,
    groupId: row.group_id,
    inviterId: row.inviter_id,
    inviteeId: row.invitee_id,
    isLink: row.token_hash !== null,
    status: row.status,
    expiresAt: row.expires_at,
    uses: row.uses,
    createdAt: row.created_at,
  }));
}

export interface IncomingInvitation {
  id: string;
  groupId: string;
  groupName: string;
  inviterId: string;
  memberCount: number;
  expiresAt: string;
}

export async function listMyInvitations(client: Client): Promise<IncomingInvitation[]> {
  const rows = check(await client.rpc("my_group_invitations"));
  return rows.map((row) => ({
    id: row.id,
    groupId: row.group_id,
    groupName: row.group_name,
    inviterId: row.inviter_id,
    memberCount: row.member_count,
    expiresAt: row.expires_at,
  }));
}

export async function inviteFriend(client: Client, groupId: string, inviteeId: string) {
  const { error } = await client.from("group_invitations").insert({ group_id: groupId, invitee_id: inviteeId });
  if (error) throw toSocialError(error);
}

export async function createLinkInvitation(client: Client, groupId: string, tokenHash: string) {
  const { error } = await client.from("group_invitations").insert({ group_id: groupId, token_hash: tokenHash });
  if (error) throw toSocialError(error);
}

export async function setInvitationStatus(
  client: Client,
  invitationId: string,
  status: "declined" | "revoked",
) {
  const { data, error } = await client
    .from("group_invitations")
    .update({ status, responded_at: new Date().toISOString() })
    .eq("id", invitationId)
    .eq("status", "pending")
    .select("id");
  if (error) throw toSocialError(error);
  if (!data?.length) throw new SocialError("not_found");
}

export async function acceptInvitation(client: Client, invitationId: string, sharing: SharingLevel) {
  const { data, error } = await client.rpc("accept_group_invitation", {
    p_invitation: invitationId,
    p_sharing: sharing,
  });
  if (error) throw toSocialError(error);
  return data;
}

export interface LinkPreview {
  groupId: string;
  groupName: string;
  inviterName: string;
  memberCount: number;
  state: "member" | "revoked" | "expired" | "open";
}

export async function previewLink(client: Client, tokenHash: string): Promise<LinkPreview | null> {
  const rows = check(await client.rpc("preview_group_link", { p_token_hash: tokenHash }));
  const row = rows[0];
  if (!row) return null;
  const state = (["member", "revoked", "expired", "open"] as const).find((item) => item === row.state) ?? "expired";
  return {
    groupId: row.group_id,
    groupName: row.group_name,
    inviterName: row.inviter_name,
    memberCount: row.member_count,
    state,
  };
}

export async function redeemLink(client: Client, tokenHash: string, sharing: SharingLevel): Promise<string> {
  const { data, error } = await client.rpc("redeem_group_link", { p_token_hash: tokenHash, p_sharing: sharing });
  if (error) throw toSocialError(error);
  return data;
}

// ---------------------------------------------------------------------------
// Chat
// ---------------------------------------------------------------------------

export interface MessageRow {
  id: string;
  groupId: string;
  senderId: string | null;
  kind: MessageKind;
  body: string;
  payload: Json;
  replyTo: string | null;
  createdAt: string;
}

export interface ReactionRow {
  messageId: string;
  userId: string;
  emoji: string;
}

export const messagePageSize = 40;

/** Newest page of messages before a time, returned oldest first. */
export async function listMessages(client: Client, groupId: string, before?: string): Promise<MessageRow[]> {
  let query = client
    .from("group_messages")
    .select("id, group_id, sender_id, kind, body, payload, reply_to, created_at")
    .eq("group_id", groupId)
    .order("created_at", { ascending: false })
    .limit(messagePageSize);
  if (before) query = query.lt("created_at", before);
  const rows = check(await query);
  return rows.reverse().map(toMessage);
}

export async function listMessagesById(client: Client, ids: readonly string[]): Promise<MessageRow[]> {
  if (ids.length === 0) return [];
  const rows = check(
    await client
      .from("group_messages")
      .select("id, group_id, sender_id, kind, body, payload, reply_to, created_at")
      .in("id", [...ids]),
  );
  return rows.map(toMessage);
}

function toMessage(row: {
  id: string;
  group_id: string;
  sender_id: string | null;
  kind: MessageKind;
  body: string;
  payload: Json;
  reply_to: string | null;
  created_at: string;
}): MessageRow {
  return {
    id: row.id,
    groupId: row.group_id,
    senderId: row.sender_id,
    kind: row.kind,
    body: row.body,
    payload: row.payload,
    replyTo: row.reply_to,
    createdAt: row.created_at,
  };
}

export async function listReactions(client: Client, messageIds: readonly string[]): Promise<ReactionRow[]> {
  if (messageIds.length === 0) return [];
  const rows = check(
    await client.from("message_reactions").select("message_id, user_id, emoji").in("message_id", [...messageIds]),
  );
  return rows.map((row) => ({ messageId: row.message_id, userId: row.user_id, emoji: row.emoji }));
}

export async function insertMessage(
  client: Client,
  message: { groupId: string; senderId: string; kind: Exclude<MessageKind, "system">; body: string; payload?: Json; replyTo?: string | null },
): Promise<string> {
  const { data, error } = await client
    .from("group_messages")
    .insert({
      group_id: message.groupId,
      sender_id: message.senderId,
      kind: message.kind,
      body: message.body,
      payload: message.payload ?? {},
      reply_to: message.replyTo ?? null,
    })
    .select("id")
    .single();
  if (error) throw toSocialError(error);
  return data.id;
}

export async function addReaction(client: Client, groupId: string, messageId: string, emoji: string) {
  const { error } = await client.from("message_reactions").insert({ group_id: groupId, message_id: messageId, emoji });
  if (error && toSocialError(error).code !== "duplicate") throw toSocialError(error);
}

export async function removeReaction(client: Client, userId: string, messageId: string, emoji: string) {
  const { error } = await client
    .from("message_reactions")
    .delete()
    .eq("message_id", messageId)
    .eq("user_id", userId)
    .eq("emoji", emoji);
  if (error) throw toSocialError(error);
}

// ---------------------------------------------------------------------------
// Nudges and repairs
// ---------------------------------------------------------------------------

export interface NudgeRow {
  id: string;
  groupId: string;
  senderId: string;
  recipientId: string;
  messageIndex: number;
  sentOn: IsoDate;
  createdAt: string;
}

export async function listNudges(client: Client, userId: string, since: IsoDate, groupId?: string): Promise<NudgeRow[]> {
  let query = client
    .from("nudges")
    .select("id, group_id, sender_id, recipient_id, message_index, sent_on, created_at")
    .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
    .gte("sent_on", since)
    .order("created_at", { ascending: false })
    .limit(100);
  if (groupId) query = query.eq("group_id", groupId);
  const rows = check(await query);
  return rows.map((row) => ({
    id: row.id,
    groupId: row.group_id,
    senderId: row.sender_id,
    recipientId: row.recipient_id,
    messageIndex: row.message_index,
    sentOn: row.sent_on,
    createdAt: row.created_at,
  }));
}

export async function insertNudge(
  client: Client,
  nudge: { groupId: string; recipientId: string; messageIndex: number; sentOn: IsoDate },
) {
  const { error } = await client.from("nudges").insert({
    group_id: nudge.groupId,
    recipient_id: nudge.recipientId,
    message_index: nudge.messageIndex,
    // The trigger replaces this with the sender's own today.
    sent_on: nudge.sentOn,
  });
  if (error) throw toSocialError(error);
}

export async function insertRepair(client: Client, groupId: string, day: IsoDate, userId: string) {
  const { error } = await client
    .from("group_streak_repairs")
    .insert({ group_id: groupId, repaired_on: day, repaired_by: userId });
  if (error) throw toSocialError(error);
}

export async function markDayComplete(client: Client, groupId: string): Promise<boolean> {
  const { data, error } = await client.rpc("mark_group_day_complete", { p_group: groupId });
  if (error) throw toSocialError(error);
  return Boolean(data);
}

// ---------------------------------------------------------------------------
// Wrapped snapshots
// ---------------------------------------------------------------------------

export interface WrappedRow {
  id: string;
  groupId: string;
  createdBy: string | null;
  from: IsoDate;
  to: IsoDate;
  data: Json;
  createdAt: string;
}

export async function listWrapped(client: Client, groupId: string): Promise<WrappedRow[]> {
  const rows = check(
    await client
      .from("group_wrapped")
      .select("id, group_id, created_by, period_from, period_to, data, created_at")
      .eq("group_id", groupId)
      .order("created_at", { ascending: false })
      .limit(20),
  );
  return rows.map((row) => ({
    id: row.id,
    groupId: row.group_id,
    createdBy: row.created_by,
    from: row.period_from,
    to: row.period_to,
    data: row.data,
    createdAt: row.created_at,
  }));
}

export async function insertWrapped(
  client: Client,
  wrapped: { groupId: string; userId: string; from: IsoDate; to: IsoDate; data: Json },
): Promise<string> {
  const { data, error } = await client
    .from("group_wrapped")
    .insert({
      group_id: wrapped.groupId,
      created_by: wrapped.userId,
      period_from: wrapped.from,
      period_to: wrapped.to,
      data: wrapped.data,
    })
    .select("id")
    .single();
  if (error) throw toSocialError(error);
  return data.id;
}

export async function deleteWrapped(client: Client, wrappedId: string) {
  const { data, error } = await client.from("group_wrapped").delete().eq("id", wrappedId).select("id");
  if (error) throw toSocialError(error);
  if (!data?.length) throw new SocialError("forbidden");
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

export interface NotificationRow {
  id: string;
  kind: NotificationKind;
  groupId: string | null;
  actorId: string | null;
  payload: Json;
  readAt: string | null;
  createdAt: string;
}

export async function listNotifications(client: Client, userId: string, limit = 30): Promise<NotificationRow[]> {
  const rows = check(
    await client
      .from("notifications")
      .select("id, kind, group_id, actor_id, payload, read_at, created_at")
      .eq("recipient_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit),
  );
  return rows.map((row) => ({
    id: row.id,
    kind: row.kind,
    groupId: row.group_id,
    actorId: row.actor_id,
    payload: row.payload,
    readAt: row.read_at,
    createdAt: row.created_at,
  }));
}

export async function countUnread(client: Client, userId: string): Promise<number> {
  const { count, error } = await client
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("recipient_id", userId)
    .is("read_at", null);
  if (error) throw toSocialError(error);
  return count ?? 0;
}

export async function markNotificationsRead(client: Client, userId: string, ids?: readonly string[]) {
  let query = client
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("recipient_id", userId)
    .is("read_at", null);
  if (ids) query = query.in("id", [...ids]);
  const { error } = await query;
  if (error) throw toSocialError(error);
}

/**
 * Deletes the caller's own notifications: the ones listed, every one already
 * read, or all of them. RLS lets a person delete only rows sent to them; the
 * recipient filter here says the same again.
 */
export async function deleteNotifications(
  client: Client,
  userId: string,
  scope: { ids: readonly string[] } | "read" | "all",
): Promise<number> {
  let query = client.from("notifications").delete({ count: "exact" }).eq("recipient_id", userId);
  if (scope === "read") query = query.not("read_at", "is", null);
  else if (scope !== "all") query = query.in("id", [...scope.ids]);
  const { error, count } = await query;
  if (error) throw toSocialError(error);
  return count ?? 0;
}

export interface NotificationPreferences {
  friendRequests: boolean;
  invitations: boolean;
  chat: boolean;
  progress: boolean;
  streak: boolean;
  nudges: boolean;
  tasks: boolean;
}

export const defaultPreferences: NotificationPreferences = {
  friendRequests: true,
  invitations: true,
  chat: true,
  progress: true,
  streak: true,
  nudges: true,
  tasks: true,
};

export async function getPreferences(client: Client, userId: string): Promise<NotificationPreferences> {
  const row = check(
    await client
      .from("notification_preferences")
      // "*": the tasks column exists only after the group tasks migration.
      .select("*")
      .eq("user_id", userId)
      .maybeSingle(),
  );
  if (!row || !("chat" in row)) return defaultPreferences;
  return {
    friendRequests: row.friend_requests,
    invitations: row.invitations,
    chat: row.chat,
    progress: row.progress,
    streak: row.streak,
    nudges: row.nudges,
    tasks: row.tasks ?? true,
  };
}

export async function savePreferences(client: Client, userId: string, preferences: NotificationPreferences) {
  const row = {
    user_id: userId,
    friend_requests: preferences.friendRequests,
    invitations: preferences.invitations,
    chat: preferences.chat,
    progress: preferences.progress,
    streak: preferences.streak,
    nudges: preferences.nudges,
    tasks: preferences.tasks,
    updated_at: new Date().toISOString(),
  };
  let { error } = await client.from("notification_preferences").upsert(row);
  // Before the group tasks migration the column is missing: save the rest.
  if (error?.code === "PGRST204") {
    const older: Partial<typeof row> = { ...row };
    delete older.tasks;
    ({ error } = await client.from("notification_preferences").upsert(older));
  }
  if (error) throw toSocialError(error);
}

export async function getLatestAnnouncement(client: Client, groupId: string): Promise<MessageRow | null> {
  const rows = check(
    await client
      .from("group_messages")
      .select("id, group_id, sender_id, kind, body, payload, reply_to, created_at")
      .eq("group_id", groupId)
      .eq("kind", "announcement")
      .order("created_at", { ascending: false })
      .limit(1),
  );
  return rows[0] ? toMessage(rows[0]) : null;
}

// ---------------------------------------------------------------------------
// Group tasks (Tugas Kelompok)
// ---------------------------------------------------------------------------

export interface GroupTaskRow {
  id: string;
  title: string;
  description: string;
  dueDate: IsoDate;
  difficulty: number;
  createdBy: string | null;
  createdAt: string;
  parts: {
    id: string;
    position: number;
    title: string;
    estimatedMinutes: number;
    completedMinutes: number;
    status: GroupTaskPartStatus;
    assigneeId: string | null;
    deadlineId: string | null;
  }[];
}

export async function listGroupTasks(client: Client, groupId: string): Promise<GroupTaskRow[]> {
  const [tasks, parts] = await Promise.all([
    client
      .from("group_tasks")
      .select("id, title, description, due_date, difficulty, created_by, created_at")
      .eq("group_id", groupId)
      .order("due_date"),
    client
      .from("group_task_parts")
      .select("id, task_id, position, title, estimated_minutes, completed_minutes, status, assignee_id, deadline_id")
      .eq("group_id", groupId)
      .order("position"),
  ]);
  const taskRows = check(tasks);
  const partRows = check(parts);
  return taskRows.map((task) => ({
    id: task.id,
    title: task.title,
    description: task.description,
    dueDate: task.due_date,
    difficulty: task.difficulty,
    createdBy: task.created_by,
    createdAt: task.created_at,
    parts: partRows
      .filter((part) => part.task_id === task.id)
      .map((part) => ({
        id: part.id,
        position: part.position,
        title: part.title,
        estimatedMinutes: part.estimated_minutes,
        completedMinutes: part.completed_minutes,
        status: part.status,
        assigneeId: part.assignee_id,
        deadlineId: part.deadline_id,
      })),
  }));
}

export async function findGroupTask(client: Client, taskId: string) {
  const rows = check(await client.from("group_tasks").select("id, group_id, title, description, created_by").eq("id", taskId).limit(1));
  return rows[0] ?? null;
}

export async function findTaskPart(client: Client, partId: string) {
  const rows = check(
    await client.from("group_task_parts").select("id, task_id, group_id, title, status, assignee_id").eq("id", partId).limit(1),
  );
  return rows[0] ?? null;
}

export async function insertGroupTask(
  client: Client,
  input: {
    groupId: string;
    title: string;
    description: string;
    dueDate: IsoDate;
    difficulty: number;
    parts: { title: string; minutes: number }[];
  },
): Promise<string> {
  return check(
    await client.rpc("create_group_task", {
      p_group: input.groupId,
      p_title: input.title,
      p_description: input.description,
      p_due: input.dueDate,
      p_difficulty: input.difficulty,
      p_parts: input.parts,
    }),
  ) as string;
}

export async function insertTaskPart(client: Client, taskId: string, title: string, minutes: number): Promise<string> {
  return check(await client.rpc("add_group_task_part", { p_task: taskId, p_title: title, p_minutes: minutes })) as string;
}

export async function deleteTaskPart(client: Client, partId: string) {
  const { error } = await client.rpc("remove_group_task_part", { p_part: partId });
  if (error) throw toSocialError(error);
}

export async function deleteGroupTask(client: Client, taskId: string) {
  const { data, error } = await client.from("group_tasks").delete().eq("id", taskId).select("id");
  if (error) throw toSocialError(error);
  // RLS lets only the creator or an owner delete; anyone else deletes nothing.
  if (!data?.length) throw new SocialError("task_forbidden");
}

/** Creates the caller's personal task and links it. Returns its id. */
export async function claimPart(client: Client, partId: string, title: string, description: string): Promise<string> {
  return check(
    await client.rpc("claim_group_task_part", { p_part: partId, p_title: title, p_description: description }),
  ) as string;
}

export async function releasePart(client: Client, partId: string, deletePersonal: boolean) {
  const { error } = await client.rpc("release_group_task_part", { p_part: partId, p_delete_personal: deletePersonal });
  if (error) throw toSocialError(error);
}

export async function updateGroupTask(
  client: Client,
  input: { taskId: string; title: string; description: string; dueDate: IsoDate; difficulty: number },
) {
  const { error } = await client.rpc("update_group_task", {
    p_task: input.taskId,
    p_title: input.title,
    p_description: input.description,
    p_due: input.dueDate,
    p_difficulty: input.difficulty,
  });
  if (error) throw toSocialError(error);
}

export async function updateTaskPart(client: Client, partId: string, title: string, minutes: number) {
  const { error } = await client.rpc("update_group_task_part", { p_part: partId, p_title: title, p_minutes: minutes });
  if (error) throw toSocialError(error);
}

/** Brings the caller's own copy of a part in line with the group task. */
export async function syncMyPart(client: Client, partId: string, title: string) {
  const { error } = await client.rpc("sync_my_group_task_part", { p_part: partId, p_title: title });
  if (error) throw toSocialError(error);
}

/** The caller's own personal tasks behind the parts they hold (RLS: owner only). */
export async function listMyPartDeadlines(client: Client, deadlineIds: readonly string[]) {
  if (deadlineIds.length === 0) return new Map<string, { dueDate: IsoDate; title: string }>();
  const rows = check(await client.from("deadlines").select("id, due_date, title").in("id", [...deadlineIds]));
  return new Map(rows.map((row) => [row.id, { dueDate: row.due_date, title: row.title }]));
}
