import { addDays, isoWeekday, type IsoDate, type IsoWeekday } from "@/features/planner/domain/dates";
import { computeCircleStreak, contributionMinutes, type CircleStreak, type MemberDay } from "./circle";

/**
 * A group's members and their daily contributions, as read from the
 * database, turned into the group streak. Each member is judged only on their
 * own contribution: one person's work never stands in for another's.
 */

export type GroupRole = "owner" | "member";
export type SharingLevel = "private" | "basic" | "detailed";

export interface GroupMemberInfo {
  userId: string;
  username: string;
  displayName: string;
  role: GroupRole;
  joinedOn: IsoDate;
  workloadSharing: SharingLevel;
  autoShareProgress: boolean;
  workDays: IsoWeekday[];
  isMe: boolean;
}

/** One row of `group_contributions()`. Minutes are null when the member keeps them private. */
export interface ContributionRow {
  userId: string;
  day: IsoDate;
  contributed: boolean;
  minutes: number | null;
  focusMinutes: number | null;
  focusSessions: number | null;
  installments: number | null;
}

export function memberDayReader(
  rows: readonly ContributionRow[],
  member: Pick<GroupMemberInfo, "userId" | "workDays">,
  today: IsoDate,
) {
  const byDay = new Map(rows.filter((row) => row.userId === member.userId).map((row) => [row.day, row]));
  return (date: IsoDate): MemberDay => {
    const row = byDay.get(date);
    if (row?.contributed) return { state: "active", minutes: row.minutes ?? contributionMinutes };
    if (date === today) return { state: "pending", minutes: 0 };
    return { state: member.workDays.includes(isoWeekday(date)) ? "missed" : "rest", minutes: 0 };
  };
}

/** The streak starts on the day a second person joined. Null while the group has one member. */
export function groupStartDate(members: readonly Pick<GroupMemberInfo, "joinedOn">[]): IsoDate | null {
  if (members.length < 2) return null;
  return [...members].map((member) => member.joinedOn).sort()[1];
}

export function computeGroupStreak({
  members,
  contributions,
  today,
  repairs,
  historyDays,
  shownDays,
}: {
  members: readonly GroupMemberInfo[];
  contributions: readonly ContributionRow[];
  today: IsoDate;
  repairs: readonly IsoDate[];
  historyDays: number;
  shownDays?: number;
}): CircleStreak | null {
  const startedOn = groupStartDate(members);
  if (!startedOn) return null;
  return computeCircleStreak({
    members: members.map((member) => ({
      id: member.userId,
      joinedOn: member.joinedOn,
      day: memberDayReader(contributions, member, today),
    })),
    startedOn,
    today,
    repairs,
    historyStart: addDays(today, -(historyDays - 1)),
    shownDays,
  });
}
