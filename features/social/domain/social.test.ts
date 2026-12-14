import { describe, expect, it } from "vitest";
import type { IsoDate, IsoWeekday } from "@/features/planner/domain/dates";
import { runWorkloadEngine } from "@/features/planner/domain/engine";
import { computeStreak } from "@/features/planner/domain/streak";
import { computeCircleStreak, ownDayReader, type CircleMemberInput } from "./circle";
import { computeGroupStreak, groupStartDate, type ContributionRow, type GroupMemberInfo } from "./group";
import { buildGroupWrapped, wrappedRangeProblem } from "./group-wrapped";
import { nudgeBlock, nudgeBlockFromError, nudgesPerDay } from "./nudge";
import { groupDistribution, groupInsights, shareWorkload, type MemberWorkload } from "./workload-map";

// 2026-12-11 is a Friday.
const today = "2026-12-11";
const weekdays: IsoWeekday[] = [1, 2, 3, 4, 5];
const log = (loggedOn: string, minutes = 30) => ({ loggedOn, minutes });

function fixedMember(id: string, joinedOn: IsoDate, states: Record<IsoDate, "active" | "missed" | "rest" | "pending">): CircleMemberInput {
  return {
    id,
    joinedOn,
    day: (date) => ({ state: states[date] ?? "rest", minutes: states[date] === "active" ? 30 : 0 }),
  };
}

const base = { today, historyStart: "2026-10-17" };

describe("computeCircleStreak", () => {
  it("counts a day only when every member contributed", () => {
    const me = ownDayReader([log("2026-12-08"), log("2026-12-09"), log("2026-12-10")], today, weekdays);
    const friend = fixedMember("f", "2026-12-08", { "2026-12-08": "active", "2026-12-09": "active", "2026-12-10": "active", "2026-12-11": "active" });
    const streak = computeCircleStreak({ ...base, members: [{ id: "me", joinedOn: "2026-12-08", day: me }, friend], startedOn: "2026-12-08", repairs: [] });
    expect(streak.current).toBe(3);
    expect(streak.status).toBe("at_risk");
    expect(streak.doneToday).toEqual(["f"]);
    expect(streak.waitingToday).toEqual(["me"]);
  });

  it("does not let one member's work stand in for another's", () => {
    const busy = ownDayReader([log("2026-12-10", 600)], today, weekdays);
    const idle = fixedMember("idle", "2026-12-10", { "2026-12-10": "missed" });
    const streak = computeCircleStreak({ ...base, members: [{ id: "busy", joinedOn: "2026-12-10", day: busy }, idle], startedOn: "2026-12-10", repairs: [] });
    expect(streak.days.find((day) => day.date === "2026-12-10")?.state).toBe("missed");
  });

  it("keeps today once everyone is done, and a day off never breaks it", () => {
    const dates = ["2026-12-04", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"];
    const me = ownDayReader(dates.map((date) => log(date, 60)), today, weekdays);
    const friend = fixedMember("f", "2026-12-04", Object.fromEntries(dates.map((date) => [date, "active"])));
    const streak = computeCircleStreak({ ...base, members: [{ id: "me", joinedOn: "2026-12-04", day: me }, friend], startedOn: "2026-12-04", repairs: [] });
    expect(streak.current).toBe(6);
    expect(streak.status).toBe("kept");
    expect(streak.days.find((day) => day.date === "2026-12-06")?.state).toBe("rest");
    expect(streak.milestoneDays).toEqual([{ days: 3, date: "2026-12-08" }]);
  });

  it("starts over on a missed work day, and a penyelamat bridges it", () => {
    const me = ownDayReader([log("2026-12-08"), log("2026-12-09"), log("2026-12-10")], today, weekdays);
    const friend = fixedMember("f", "2026-12-08", { "2026-12-08": "active", "2026-12-09": "missed", "2026-12-10": "active" });
    const input = { ...base, members: [{ id: "me", joinedOn: "2026-12-08", day: me }, friend], startedOn: "2026-12-08" };
    const broken = computeCircleStreak({ ...input, repairs: [] });
    expect(broken.current).toBe(1);
    expect(broken.repairable).toBe("2026-12-09");
    const bridged = computeCircleStreak({ ...input, repairs: ["2026-12-09"] });
    expect(bridged.current).toBe(2);
    expect(bridged.repairable).toBeNull();
  });

  it("closes the repair window after two days", () => {
    const me = ownDayReader([log("2026-12-08")], today, weekdays);
    const friend = fixedMember("f", "2026-12-08", { "2026-12-08": "active", "2026-12-09": "active", "2026-12-10": "active" });
    const members = [{ id: "me", joinedOn: "2026-12-08", day: me }, friend];
    expect(computeCircleStreak({ ...base, members, startedOn: "2026-12-08", repairs: [] }).status).toBe("broken");
    expect(computeCircleStreak({ ...base, members, startedOn: "2026-12-08", today: "2026-12-14", repairs: [] }).repairable).toBeNull();
  });

  it("leaves the personal streak exactly as it was", () => {
    const entries = [log("2026-12-08"), log("2026-12-10")];
    const personal = computeStreak({ entries, today, workDays: weekdays, historyDays: 56 });
    computeCircleStreak({ ...base, members: [{ id: "me", joinedOn: "2026-12-08", day: ownDayReader(entries, today, weekdays) }], startedOn: "2026-12-08", repairs: [] });
    expect(computeStreak({ entries, today, workDays: weekdays, historyDays: 56 })).toEqual(personal);
  });
});

const member = (userId: string, joinedOn: IsoDate, extra: Partial<GroupMemberInfo> = {}): GroupMemberInfo => ({
  userId,
  username: userId,
  displayName: userId.toUpperCase(),
  role: "member",
  joinedOn,
  workloadSharing: "basic",
  autoShareProgress: false,
  workDays: weekdays,
  isMe: false,
  ...extra,
});
const row = (userId: string, day: IsoDate, minutes: number | null = 60): ContributionRow => ({
  userId,
  day,
  contributed: true,
  minutes,
  focusMinutes: minutes,
  focusSessions: minutes === null ? null : 1,
  installments: minutes === null ? null : 0,
});

describe("computeGroupStreak", () => {
  it("starts when the second person joins and needs two people", () => {
    expect(groupStartDate([member("a", "2026-12-01")])).toBeNull();
    expect(groupStartDate([member("a", "2026-12-01"), member("b", "2026-12-09"), member("c", "2026-12-05")])).toBe("2026-12-05");
  });

  it("counts kept days from real contribution rows, private members included", () => {
    const members = [member("a", "2026-12-08"), member("b", "2026-12-08", { workloadSharing: "private" })];
    const contributions = ["2026-12-08", "2026-12-09", "2026-12-10"].flatMap((day) => [row("a", day), row("b", day, null)]);
    const streak = computeGroupStreak({ members, contributions, today, repairs: [], historyDays: 56 });
    expect(streak?.current).toBe(3);
    expect(streak?.status).toBe("at_risk");
  });
});

describe("nudges", () => {
  it("blocks self, done, resting, repeat and over-limit nudges", () => {
    const input = { isMe: false, alreadyNudgedToday: false, sentToday: 0 };
    expect(nudgeBlock({ ...input, isMe: true, memberState: "pending" })).toBe("self");
    expect(nudgeBlock({ ...input, memberState: "active" })).toBe("done");
    expect(nudgeBlock({ ...input, memberState: "rest" })).toBe("resting");
    expect(nudgeBlock({ ...input, memberState: "pending", alreadyNudgedToday: true })).toBe("already");
    expect(nudgeBlock({ ...input, memberState: "pending", sentToday: nudgesPerDay })).toBe("daily_limit");
    expect(nudgeBlock({ ...input, memberState: "pending" })).toBeNull();
  });

  it("reads the database trigger's reasons", () => {
    expect(nudgeBlockFromError("nudge_daily_limit")).toBe("daily_limit");
    expect(nudgeBlockFromError("nudge_done")).toBe("done");
  });
});

describe("workload map", () => {
  const engine = (weeklyCapacityMinutes: number | null, estimatedMinutes: number) =>
    runWorkloadEngine({
      today,
      workDays: weekdays,
      weeklyCapacityMinutes,
      weeklyOverrides: {},
      deadlines: [
        { id: "t", title: "x", dueDate: "2026-12-18", estimatedMinutes, completedMinutes: 0, difficulty: 3, status: "todo" },
      ],
      progress: [],
    }).schedule;

  it("shows nothing of a private member and no daily map at basic", () => {
    const schedule = engine(600, 300);
    expect(shareWorkload("p", "private", schedule)).toMatchObject({ shared: false, weeks: [], days: null });
    const basic = shareWorkload("b", "basic", schedule);
    expect(basic.weeks).toHaveLength(4);
    expect(basic.days).toBeNull();
    expect(basic.weeks[0]).not.toHaveProperty("loadMinutes");
    const detailed = shareWorkload("d", "detailed", schedule);
    expect(detailed.days?.length).toBeGreaterThan(0);
    expect(detailed.overflowMinutes).toBe(0);
  });

  it("uses the engine's own scores, so the group map matches the personal one", () => {
    const schedule = engine(600, 300);
    const shared = shareWorkload("b", "basic", schedule);
    expect(shared.weeks[0].score).toBe(schedule.weeks.find((week) => week.weekStart === shared.weeks[0].weekStart)?.score ?? null);
  });

  it("names overloaded members instead of averaging them away", () => {
    const light = shareWorkload("light", "basic", engine(1200, 60));
    const heavy = shareWorkload("heavy", "basic", engine(120, 1200));
    const hidden: MemberWorkload = shareWorkload("hidden", "private", engine(600, 60));
    const distribution = groupDistribution([light, heavy, hidden], today);
    // Work that does not fit counts in the week of the due date (next week here).
    const dueWeek = distribution.find((week) => week.weekStart === "2026-12-14");
    expect(dueWeek?.overload).toEqual(["heavy"]);
    expect(dueWeek?.comfortable).toEqual(["light"]);
    expect(dueWeek?.hidden).toEqual(["hidden"]);
    expect(dueWeek?.median).not.toBeNull();
    const insights = groupInsights(distribution, 3);
    expect(insights).toContainEqual({ kind: "overload", weekStart: "2026-12-14", userIds: ["heavy"] });
    expect(insights).toContainEqual({ kind: "uneven", weekStart: "2026-12-14" });
    expect(insights).toContainEqual({ kind: "hidden", count: 1 });
  });

  it("says so when nobody shares", () => {
    const hidden = shareWorkload("h", "private", engine(600, 60));
    expect(groupInsights(groupDistribution([hidden], today), 1)).toEqual([{ kind: "nothing_shared" }]);
  });
});

describe("group wrapped", () => {
  it("rejects ranges in the wrong order, in the future, or too long", () => {
    expect(wrappedRangeProblem("2026-12-10", "2026-12-01", today)).toBe("order");
    expect(wrappedRangeProblem("2026-12-01", "2026-12-12", today)).toBe("future");
    expect(wrappedRangeProblem("2026-01-01", "2026-12-10", today)).toBe("too_long");
    expect(wrappedRangeProblem("2026-12-01", "2026-12-10", today)).toBeNull();
  });

  it("totals only shared minutes, but counts every member's contributed days", () => {
    const members = [member("a", "2026-12-07"), member("b", "2026-12-07", { workloadSharing: "private", isMe: true })];
    const contributions = [row("a", "2026-12-08", 60), row("a", "2026-12-09", 30), row("b", "2026-12-08", 90)];
    const streak = computeGroupStreak({ members, contributions, today, repairs: [], historyDays: 56, shownDays: 60 });
    const wrapped = buildGroupWrapped({
      groupName: "G",
      from: "2026-12-07",
      to: "2026-12-10",
      today,
      members,
      contributions,
      streak,
      distribution: null,
    });
    expect(wrapped.totals.minutes).toBe(90);
    expect(wrapped.hiddenMembers).toBe(1);
    expect(wrapped.members.find((item) => item.userId === "b")).toMatchObject({ contributedDays: 1, minutes: null });
    expect(wrapped.bestDay).toEqual({ date: "2026-12-08", contributors: 2 });
    expect(wrapped.streak.keptDays).toBe(1);
    // One bar per day of the range, counting who contributed, never minutes.
    expect(wrapped.days).toEqual([
      { date: "2026-12-07", contributors: 0 },
      { date: "2026-12-08", contributors: 2 },
      { date: "2026-12-09", contributors: 1 },
      { date: "2026-12-10", contributors: 0 },
    ]);
  });
});
