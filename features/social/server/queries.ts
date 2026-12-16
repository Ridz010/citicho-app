import "server-only";
import { cache } from "react";
import { z } from "zod";
import { requireSessionUser } from "@/features/auth/server/session";
import { addDays, todayIn, type IsoDate } from "@/features/planner/domain/dates";
import { getProfile } from "@/features/planner/server/repository";
import type { Json } from "@/lib/supabase/database.types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CircleStatus, CircleStreak, MemberDayState } from "../domain/circle";
import { computeGroupStreak, memberDayReader, type ContributionRow, type GroupMemberInfo } from "../domain/group";
import type { GroupWrappedData } from "../domain/group-wrapped";
import { sortTasks, type GroupTask } from "../domain/group-tasks";
import { defaultDifficulty, isDifficulty, type Difficulty } from "@/features/planner/domain/tasks";
import {
  SocialError,
  countUnread,
  getGroup,
  getPreferences,
  listContributions,
  listFriendships,
  listGroupInvitations,
  listGroupMembers,
  listGroupMemberships,
  listDirectory,
  listGroups,
  listGroupTasks,
  listMyPartDeadlines,
  listMessages,
  listMessagesById,
  listMyInvitations,
  listMyMemberships,
  listNotifications,
  listNudges,
  listPeople,
  listReactions,
  listRepairs,
  listWrapped,
  type Client,
  type GroupRow,
  type InvitationRow,
  type MessageRow,
  type NotificationPreferences,
  type NotificationRow,
  type NudgeRow,
  type PersonRef,
} from "./repository";

/** The same window as the planner's progress history and the personal streak. */
export const historyDays = 8 * 7;

export type Loaded<T> =
  | { status: "ok"; data: T }
  | { status: "unavailable" }
  | { status: "not_found" }
  | { status: "error" };

function failure(error: unknown): Exclude<Loaded<never>, { status: "ok" }> {
  if (error instanceof SocialError) {
    if (error.code === "unavailable") return { status: "unavailable" };
    if (error.code === "not_member" || error.code === "not_found") return { status: "not_found" };
  }
  return { status: "error" };
}

const uuid = z.uuid();
export const isUuid = (value: string) => uuid.safeParse(value).success;

/** The signed-in person, their client and their own "today". Once per request. */
export const getSocialContext = cache(async () => {
  const user = await requireSessionUser();
  const supabase = await createSupabaseServerClient();
  const profile = await getProfile(supabase, user.id, user.email.split("@")[0] || "CitiCho");
  return { user, supabase, profile, today: todayIn(profile.timeZone) };
});

// ---------------------------------------------------------------------------
// Streak summary of one group (lists and the Hari ini card)
// ---------------------------------------------------------------------------

export interface StreakSummary {
  current: number;
  longest: number;
  status: CircleStatus;
  memberCount: number;
  doneToday: number;
  waitingToday: number;
  meDone: boolean;
  repairable: IsoDate | null;
}

function summarize(streak: CircleStreak | null, userId: string, memberCount: number): StreakSummary | null {
  if (!streak) return null;
  return {
    current: streak.current,
    longest: streak.longest,
    status: streak.status,
    memberCount,
    doneToday: streak.doneToday.length,
    waitingToday: streak.waitingToday.length,
    meDone: streak.doneToday.includes(userId),
    repairable: streak.repairable,
  };
}

async function loadStreak(client: Client, groupId: string, userId: string, today: IsoDate) {
  const [members, contributions, repairs] = await Promise.all([
    listGroupMembers(client, groupId, userId),
    listContributions(client, groupId, addDays(today, -(historyDays - 1)), today),
    listRepairs(client, groupId),
  ]);
  const streak = computeGroupStreak({ members, contributions, today, repairs, historyDays, shownDays: historyDays });
  return { members, contributions, repairs, streak };
}

// ---------------------------------------------------------------------------
// Streak Bersama home: friends, requests, groups, invitations
// ---------------------------------------------------------------------------

export interface FriendEntry extends PersonRef {
  friendshipId: string;
  since: string;
}

export interface FriendRequestEntry {
  id: string;
  person: PersonRef;
  createdAt: string;
}

export interface GroupListEntry {
  id: string;
  name: string;
  description: string;
  role: "owner" | "member";
  memberCount: number;
  members: PersonRef[];
  streak: StreakSummary | null;
}

export interface InvitationEntry {
  id: string;
  groupId: string;
  groupName: string;
  inviter: PersonRef | null;
  memberCount: number;
  expiresAt: string;
}

export interface NudgeEntry {
  id: string;
  groupId: string;
  groupName: string;
  person: PersonRef | null;
  direction: "sent" | "received";
  messageIndex: number;
  sentOn: IsoDate;
  createdAt: string;
}

export interface SocialHome {
  me: PersonRef | null;
  isDemo: boolean;
  today: IsoDate;
  friends: FriendEntry[];
  incoming: FriendRequestEntry[];
  outgoing: FriendRequestEntry[];
  groups: GroupListEntry[];
  invitations: InvitationEntry[];
  nudges: NudgeEntry[];
  /** First page of people to add as friends (not friends, no open request). */
  directory: { people: PersonRef[]; hasMore: boolean };
}

export const directoryPageSize = 12;

/** Everyone the caller is linked to: friends and pending requests either way. */
export function directoryExclusions(
  friendships: readonly { requesterId: string; addresseeId: string; status: string }[],
  userId: string,
): string[] {
  return friendships
    .filter((row) => row.status === "accepted" || row.status === "pending")
    .map((row) => (row.requesterId === userId ? row.addresseeId : row.requesterId));
}

export const getSocialHome = cache(async (): Promise<Loaded<SocialHome>> => {
  const { user, supabase, today } = await getSocialContext();
  try {
    const [friendships, memberships, invitations, nudges] = await Promise.all([
      listFriendships(supabase, user.id),
      listMyMemberships(supabase, user.id),
      listMyInvitations(supabase),
      listNudges(supabase, user.id, addDays(today, -6)),
    ]);
    const groupIds = memberships.map((member) => member.groupId);
    const [groups, allMembers, streaks, directory] = await Promise.all([
      listGroups(supabase, groupIds),
      listGroupMemberships(supabase, groupIds),
      Promise.all(groupIds.map((id) => loadStreak(supabase, id, user.id, today).catch(() => null))),
      listDirectory(supabase, user.id, directoryExclusions(friendships, user.id), { offset: 0, limit: directoryPageSize }).catch(() => ({
        people: [],
        hasMore: false,
      })),
    ]);

    const people = await listPeople(supabase, [
      user.id,
      ...friendships.flatMap((row) => [row.requesterId, row.addresseeId]),
      ...invitations.map((row) => row.inviterId),
      ...allMembers.map((row) => row.userId),
      ...nudges.flatMap((row) => [row.senderId, row.recipientId]),
    ]);
    const other = (row: { requesterId: string; addresseeId: string }) =>
      people.get(row.requesterId === user.id ? row.addresseeId : row.requesterId);

    const friends: FriendEntry[] = [];
    const incoming: FriendRequestEntry[] = [];
    const outgoing: FriendRequestEntry[] = [];
    for (const row of friendships) {
      const person = other(row);
      if (!person) continue;
      if (row.status === "accepted") {
        friends.push({ ...person, friendshipId: row.id, since: row.respondedAt ?? row.createdAt });
      } else if (row.status === "pending") {
        (row.addresseeId === user.id ? incoming : outgoing).push({ id: row.id, person, createdAt: row.createdAt });
      }
    }
    friends.sort((a, b) => a.displayName.localeCompare(b.displayName));

    const groupById = new Map(groups.map((group) => [group.id, group]));
    const groupList: GroupListEntry[] = memberships.flatMap((membership, index) => {
      const group = groupById.get(membership.groupId);
      if (!group) return [];
      const members = allMembers.filter((row) => row.groupId === group.id);
      return [
        {
          id: group.id,
          name: group.name,
          description: group.description,
          role: membership.role,
          memberCount: members.length,
          members: members.flatMap((row) => people.get(row.userId) ?? []).slice(0, 6),
          streak: summarize(streaks[index]?.streak ?? null, user.id, members.length),
        },
      ];
    });

    return {
      status: "ok",
      data: {
        me: people.get(user.id) ?? null,
        isDemo: user.isDemo,
        today,
        friends,
        incoming,
        outgoing,
        groups: groupList,
        invitations: invitations.map((row) => ({
          id: row.id,
          groupId: row.groupId,
          groupName: row.groupName,
          inviter: people.get(row.inviterId) ?? null,
          memberCount: row.memberCount,
          expiresAt: row.expiresAt,
        })),
        nudges: nudges.map((row) => toNudgeEntry(row, user.id, people, groupById)),
        directory,
      },
    };
  } catch (error) {
    return failure(error);
  }
});

function toNudgeEntry(
  row: NudgeRow,
  userId: string,
  people: Map<string, PersonRef>,
  groups: Map<string, Pick<GroupRow, "name">>,
): NudgeEntry {
  const sent = row.senderId === userId;
  return {
    id: row.id,
    groupId: row.groupId,
    groupName: groups.get(row.groupId)?.name ?? "",
    person: people.get(sent ? row.recipientId : row.senderId) ?? null,
    direction: sent ? "sent" : "received",
    messageIndex: row.messageIndex,
    sentOn: row.sentOn,
    createdAt: row.createdAt,
  };
}

// ---------------------------------------------------------------------------
// One group
// ---------------------------------------------------------------------------

export interface MemberToday {
  state: MemberDayState;
  /** Null when the member keeps their minutes private. */
  minutes: number | null;
}

export interface PendingInvitation extends InvitationRow {
  invitee: PersonRef | null;
  inviter: PersonRef | null;
}

export interface GroupSnapshot {
  group: GroupRow;
  today: IsoDate;
  me: GroupMemberInfo;
  isOwner: boolean;
  isDemo: boolean;
  members: GroupMemberInfo[];
  contributions: ContributionRow[];
  repairs: IsoDate[];
  streak: CircleStreak | null;
  memberToday: Record<string, MemberToday>;
  nudges: { sentToday: number; nudgedToday: string[]; history: NudgeEntry[] };
  invitations: PendingInvitation[];
  /** Friends who are not in the group and have no open invitation. */
  invitableFriends: PersonRef[];
}

export const getGroupSnapshot = cache(async (groupId: string): Promise<Loaded<GroupSnapshot>> => {
  if (!isUuid(groupId)) return { status: "not_found" };
  const { user, supabase, today } = await getSocialContext();
  try {
    const group = await getGroup(supabase, groupId);
    // RLS hides groups the caller is not in.
    if (!group) return { status: "not_found" };

    const [{ members, contributions, repairs, streak }, invitations, nudges, friendships] = await Promise.all([
      loadStreak(supabase, groupId, user.id, today),
      listGroupInvitations(supabase, groupId),
      listNudges(supabase, user.id, addDays(today, -13), groupId),
      listFriendships(supabase, user.id),
    ]);
    const me = members.find((member) => member.isMe);
    if (!me) return { status: "not_found" };

    const people = await listPeople(supabase, [
      ...invitations.flatMap((row) => [row.inviterId, row.inviteeId ?? ""]),
      ...nudges.flatMap((row) => [row.senderId, row.recipientId]),
      ...friendships.flatMap((row) => [row.requesterId, row.addresseeId]),
    ]);

    const memberToday: Record<string, MemberToday> = {};
    for (const member of members) {
      const day = memberDayReader(contributions, member, today)(today);
      const row = contributions.find((item) => item.userId === member.userId && item.day === today);
      const shares = member.isMe || member.workloadSharing !== "private";
      memberToday[member.userId] = {
        state: member.joinedOn > today ? "away" : day.state,
        minutes: shares ? (row?.minutes ?? 0) : null,
      };
    }

    const memberIds = new Set(members.map((member) => member.userId));
    const invited = new Set(invitations.flatMap((row) => row.inviteeId ?? []));
    const invitableFriends = friendships
      .filter((row) => row.status === "accepted")
      .map((row) => (row.requesterId === user.id ? row.addresseeId : row.requesterId))
      .filter((id) => !memberIds.has(id) && !invited.has(id))
      .flatMap((id) => people.get(id) ?? []);

    // Members see the invitations to friends; only owners see links.
    const isOwner = me.role === "owner";
    const sentToday = nudges.filter((row) => row.senderId === user.id && row.sentOn === today);

    return {
      status: "ok",
      data: {
        group,
        today,
        me,
        isOwner,
        isDemo: user.isDemo,
        members,
        contributions,
        repairs,
        streak,
        memberToday,
        nudges: {
          sentToday: sentToday.length,
          nudgedToday: sentToday.map((row) => row.recipientId),
          history: nudges.map((row) => toNudgeEntry(row, user.id, people, new Map([[group.id, group]]))),
        },
        invitations: invitations
          .filter((row) => isOwner || !row.isLink)
          .map((row) => ({
            ...row,
            invitee: row.inviteeId ? (people.get(row.inviteeId) ?? null) : null,
            inviter: people.get(row.inviterId) ?? null,
          })),
        invitableFriends,
      },
    };
  } catch (error) {
    return failure(error);
  }
});

// ---------------------------------------------------------------------------
// Chat
// ---------------------------------------------------------------------------

export interface ChatMessage {
  id: string;
  kind: MessageRow["kind"];
  body: string;
  payload: Json;
  senderId: string | null;
  replyTo: string | null;
  createdAt: string;
  /** Emoji to the ids of the people who reacted. */
  reactions: Record<string, string[]>;
}

export interface ReplyPreview {
  id: string;
  senderId: string | null;
  kind: MessageRow["kind"];
  body: string;
}

export interface ChatPage {
  messages: ChatMessage[];
  /** Messages a reply points at that are not on this page. */
  replies: Record<string, ReplyPreview>;
  /** Names of everyone on the page, also people who left the group. */
  people: Record<string, PersonRef>;
  hasMore: boolean;
}

export async function loadChatPage(client: Client, groupId: string, before?: string): Promise<ChatPage> {
  const rows = await listMessages(client, groupId, before);
  const ids = new Set(rows.map((row) => row.id));
  const missing = rows.flatMap((row) => (row.replyTo && !ids.has(row.replyTo) ? [row.replyTo] : []));
  const [reactions, replyRows] = await Promise.all([
    listReactions(client, [...ids]),
    listMessagesById(client, missing),
  ]);
  const people = await listPeople(client, [
    ...rows.flatMap((row) => row.senderId ?? []),
    ...replyRows.flatMap((row) => row.senderId ?? []),
    ...rows.flatMap((row) => personIdsIn(row.payload)),
  ]);

  return {
    messages: rows.map((row) => {
      const grouped: Record<string, string[]> = {};
      for (const reaction of reactions) {
        if (reaction.messageId === row.id) (grouped[reaction.emoji] ??= []).push(reaction.userId);
      }
      return {
        id: row.id,
        kind: row.kind,
        body: row.body,
        payload: row.payload,
        senderId: row.senderId,
        replyTo: row.replyTo,
        createdAt: row.createdAt,
        reactions: grouped,
      };
    }),
    replies: Object.fromEntries(
      replyRows.map((row) => [row.id, { id: row.id, senderId: row.senderId, kind: row.kind, body: row.body }]),
    ),
    people: Object.fromEntries(people),
    hasMore: rows.length >= 40,
  };
}

/** System messages name people by id in their payload. */
function personIdsIn(payload: Json): string[] {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return [];
  const id = payload.user_id;
  return typeof id === "string" ? [id] : [];
}

export const getGroupChat = cache(async (groupId: string): Promise<Loaded<ChatPage>> => {
  if (!isUuid(groupId)) return { status: "not_found" };
  const { supabase } = await getSocialContext();
  try {
    return { status: "ok", data: await loadChatPage(supabase, groupId) };
  } catch (error) {
    return failure(error);
  }
});

// ---------------------------------------------------------------------------
// Wrapped snapshots
// ---------------------------------------------------------------------------

export interface SavedWrapped {
  id: string;
  createdBy: PersonRef | null;
  createdAt: string;
  from: IsoDate;
  to: IsoDate;
  data: GroupWrappedData;
}

function isWrappedData(value: Json): value is Json & GroupWrappedData {
  return Boolean(value && typeof value === "object" && !Array.isArray(value) && value.version === 1);
}

export const getGroupWrappedList = cache(async (groupId: string): Promise<Loaded<SavedWrapped[]>> => {
  if (!isUuid(groupId)) return { status: "not_found" };
  const { supabase } = await getSocialContext();
  try {
    const rows = await listWrapped(supabase, groupId);
    const people = await listPeople(supabase, rows.flatMap((row) => row.createdBy ?? []));
    return {
      status: "ok",
      data: rows.flatMap((row) => {
        const data = row.data;
        if (!isWrappedData(data)) return [];
        return [
          {
            id: row.id,
            createdBy: row.createdBy ? (people.get(row.createdBy) ?? null) : null,
            createdAt: row.createdAt,
            from: row.from,
            to: row.to,
            data: data as GroupWrappedData,
          },
        ];
      }),
    };
  } catch (error) {
    return failure(error);
  }
});

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

export interface NotificationEntry {
  id: string;
  kind: NotificationRow["kind"];
  groupId: string | null;
  groupName: string;
  actor: PersonRef | null;
  payload: Record<string, Json | undefined>;
  read: boolean;
  createdAt: string;
}

export interface NotificationFeed {
  items: NotificationEntry[];
  unread: number;
}

export async function loadNotifications(client: Client, userId: string): Promise<NotificationFeed> {
  const [rows, unread] = await Promise.all([listNotifications(client, userId), countUnread(client, userId)]);
  const people = await listPeople(client, rows.flatMap((row) => row.actorId ?? []));
  return {
    unread,
    items: rows.map((row) => {
      const payload =
        row.payload && typeof row.payload === "object" && !Array.isArray(row.payload) ? row.payload : {};
      return {
        id: row.id,
        kind: row.kind,
        groupId: row.groupId,
        groupName: typeof payload.group_name === "string" ? payload.group_name : "",
        actor: row.actorId ? (people.get(row.actorId) ?? null) : null,
        payload,
        read: row.readAt !== null,
        createdAt: row.createdAt,
      };
    }),
  };
}

export const getNotificationFeed = cache(async (): Promise<Loaded<NotificationFeed>> => {
  const { user, supabase } = await getSocialContext();
  try {
    return { status: "ok", data: await loadNotifications(supabase, user.id) };
  } catch (error) {
    return failure(error);
  }
});

export const getNotificationPreferences = cache(async (): Promise<Loaded<NotificationPreferences>> => {
  const { user, supabase } = await getSocialContext();
  try {
    return { status: "ok", data: await getPreferences(supabase, user.id) };
  } catch (error) {
    return failure(error);
  }
});

// ---------------------------------------------------------------------------
// Group tasks (Tugas Kelompok)
// ---------------------------------------------------------------------------

/**
 * The group's tasks and their parts. A part's link to a personal task is
 * kept only for the member who holds it: nobody else needs that id.
 */
export const getGroupTasks = cache(async (groupId: string): Promise<Loaded<GroupTask[]>> => {
  if (!isUuid(groupId)) return { status: "not_found" };
  const { user, supabase } = await getSocialContext();
  try {
    const rows = await listGroupTasks(supabase, groupId);
    const mine = await listMyPartDeadlines(
      supabase,
      rows.flatMap((row) => row.parts.flatMap((part) => (part.assigneeId === user.id && part.deadlineId ? [part.deadlineId] : []))),
    );
    return {
      status: "ok",
      data: sortTasks(
        rows.map((row) => ({
          ...row,
          difficulty: (isDifficulty(row.difficulty) ? row.difficulty : defaultDifficulty) as Difficulty,
          parts: row.parts.map((part) => {
            const own = part.assigneeId === user.id;
            return {
              ...part,
              deadlineId: own ? part.deadlineId : null,
              personal: own && part.deadlineId ? (mine.get(part.deadlineId) ?? null) : null,
            };
          }),
        })),
      ),
    };
  } catch (error) {
    return failure(error);
  }
});
