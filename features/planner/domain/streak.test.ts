import { describe, expect, it } from "vitest";
import type { IsoWeekday } from "./dates";
import { computeStreak } from "./streak";
import { buildWrapped, type WrappedEntry } from "./wrapped";

// 2026-12-11 is a Friday.
const today = "2026-12-11";
const weekdays: IsoWeekday[] = [1, 2, 3, 4, 5];
const day = (loggedOn: string, minutes = 30) => ({ loggedOn, minutes });

describe("computeStreak", () => {
  it("counts consecutive work days up to today", () => {
    const streak = computeStreak({
      entries: [day("2026-12-09"), day("2026-12-10"), day("2026-12-11")],
      today,
      workDays: weekdays,
      historyDays: 56,
    });
    expect(streak.current).toBe(3);
    expect(streak.activeToday).toBe(true);
    expect(streak.atRisk).toBe(false);
  });

  it("keeps the streak alive while today is still open", () => {
    const streak = computeStreak({ entries: [day("2026-12-10")], today, workDays: weekdays, historyDays: 56 });
    expect(streak.current).toBe(1);
    expect(streak.atRisk).toBe(true);
  });

  it("does not break on a day off, but a missed work day resets it", () => {
    // Fri 4, (Sat 5, Sun 6 off), Mon 7, Tue 8, missed Wed 9, Thu 10.
    const streak = computeStreak({
      entries: [day("2026-12-04"), day("2026-12-07"), day("2026-12-08"), day("2026-12-10")],
      today,
      workDays: weekdays,
      historyDays: 56,
    });
    expect(streak.longest).toBe(3);
    expect(streak.current).toBe(1);
    expect(streak.days.find((d) => d.date === "2026-12-06")?.state).toBe("rest");
    expect(streak.days.find((d) => d.date === "2026-12-09")?.state).toBe("missed");
  });

  it("ignores days whose work was undone", () => {
    const streak = computeStreak({
      entries: [day("2026-12-10", 30), day("2026-12-10", -30)],
      today,
      workDays: weekdays,
      historyDays: 56,
    });
    expect(streak.current).toBe(0);
    expect(streak.nextMilestone).toBe(3);
  });
});

describe("buildWrapped", () => {
  const entry = (overrides: Partial<WrappedEntry>): WrappedEntry => ({
    minutes: 60,
    loggedOn: today,
    effortRating: null,
    source: "focus",
    deadlineId: "a",
    ...overrides,
  });
  const tasks = [
    { id: "a", title: "Laporan", dueDate: "2026-12-12", completedAt: "2026-12-10T05:00:00Z" },
    { id: "b", title: "Esai", dueDate: "2026-12-01", completedAt: "2026-12-09T05:00:00Z" },
  ];
  const timeZoneDate = (timestamp: string) => timestamp.slice(0, 10);

  it("compares the last 7 days with the 7 before", () => {
    const wrapped = buildWrapped({
      period: "week",
      today,
      entries: [
        entry({ loggedOn: "2026-12-11", minutes: 120 }),
        entry({ loggedOn: "2026-12-10", minutes: 60, deadlineId: "b" }),
        entry({ loggedOn: "2026-12-02", minutes: 90 }),
      ],
      tasks,
      workDays: weekdays,
      timeZoneDate,
    });
    expect(wrapped.from).toBe("2026-12-05");
    expect(wrapped.totalMinutes).toBe(180);
    expect(wrapped.previousMinutes).toBe(90);
    expect(wrapped.changePercent).toBe(100);
    expect(wrapped.activeDays).toBe(2);
    expect(wrapped.bestDay).toEqual({ date: "2026-12-11", minutes: 120 });
    expect(wrapped.topTask).toEqual({ id: "a", title: "Laporan", minutes: 120 });
    expect(wrapped.tasksFinished).toBe(2);
    expect(wrapped.tasksFinishedOnTime).toBe(1);
    expect(wrapped.longestStreak).toBe(2);
  });

  it("calls an empty period a fresh start", () => {
    const wrapped = buildWrapped({ period: "month", today, entries: [], tasks: [], workDays: weekdays, timeZoneDate });
    expect(wrapped.persona).toBe("starter");
    expect(wrapped.changePercent).toBeNull();
    expect(wrapped.bestDay).toBeNull();
  });

  it("names a period worked on most days steady", () => {
    const entries = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"].map((loggedOn) =>
      entry({ loggedOn }),
    );
    const wrapped = buildWrapped({ period: "week", today, entries, tasks: [], workDays: weekdays, timeZoneDate });
    expect(wrapped.persona).toBe("steady");
  });
});
