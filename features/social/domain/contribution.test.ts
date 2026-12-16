import { describe, expect, it } from "vitest";
import { contributionBoard } from "./contribution";
import type { ContributionRow, GroupMemberInfo } from "./group";
import type { GroupTaskPart } from "./group-tasks";

const member = (userId: string, extra: Partial<GroupMemberInfo> = {}): GroupMemberInfo => ({
  userId,
  username: userId,
  displayName: userId.toUpperCase(),
  role: "member",
  joinedOn: "2026-12-01",
  workloadSharing: "basic",
  autoShareProgress: false,
  workDays: [1, 2, 3, 4, 5],
  isMe: false,
  ...extra,
});

const row = (userId: string, day: string, minutes: number | null): ContributionRow => ({
  userId,
  day,
  contributed: (minutes ?? 30) >= 30,
  minutes,
  focusMinutes: 0,
  focusSessions: 0,
  installments: 1,
});

const part = (assigneeId: string | null, status: GroupTaskPart["status"], minutes = 120): GroupTaskPart => ({
  id: `${assigneeId}-${status}-${minutes}`,
  position: 0,
  title: "Bagian",
  estimatedMinutes: minutes,
  completedMinutes: status === "done" ? minutes : 0,
  status,
  assigneeId,
  deadlineId: null,
});

describe("contributionBoard", () => {
  const today = "2026-12-16";

  it("sums the last seven days and ranks members by minutes", () => {
    const board = contributionBoard({
      members: [member("a", { isMe: true }), member("b")],
      contributions: [row("a", "2026-12-16", 60), row("b", "2026-12-15", 120), row("b", "2026-12-14", 30), row("b", "2026-12-01", 600)],
      today,
      tasks: null,
    });
    expect(board.entries.map((entry) => [entry.userId, entry.minutes, entry.activeDays])).toEqual([
      ["b", 150, 2],
      ["a", 60, 1],
    ]);
    expect(board.maxMinutes).toBe(150);
    expect(board.empty).toBe(false);
    expect(board.entries[0].parts).toBeNull();
  });

  it("hides minutes of private members but keeps their active days", () => {
    const board = contributionBoard({
      members: [member("a", { isMe: true, workloadSharing: "private" }), member("b", { workloadSharing: "private" })],
      contributions: [row("a", today, 60), row("b", today, null)],
      today,
      tasks: null,
    });
    const b = board.entries.find((entry) => entry.userId === "b");
    expect(b).toMatchObject({ minutes: null, activeDays: 1 });
    // The caller always sees their own minutes.
    expect(board.entries.find((entry) => entry.userId === "a")?.minutes).toBe(60);
    expect(board.hiddenCount).toBe(1);
  });

  it("counts finished parts as contribution, and is empty when nothing happened", () => {
    const members = [member("a"), member("b")];
    const board = contributionBoard({
      members,
      contributions: [],
      today,
      tasks: [{ parts: [part("a", "done"), part("a", "claimed"), part(null, "open")] }],
    });
    expect(board.entries[0]).toMatchObject({ userId: "a", parts: { held: 2, done: 1, heldMinutes: 240, doneMinutes: 120 } });
    expect(board.empty).toBe(false);
    expect(contributionBoard({ members, contributions: [], today, tasks: [] }).empty).toBe(true);
  });
});
