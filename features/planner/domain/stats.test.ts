import { describe, expect, it } from "vitest";
import { recentWeekStarts, weekStats, type StatsEntry } from "./stats";

const entry = (overrides: Partial<StatsEntry>): StatsEntry => ({
  minutes: 30, difficulty: 3, effortRating: null, loggedOn: "2026-12-08", source: "installment", deadlineId: null, ...overrides,
});

describe("weekStats", () => {
  it("adds up net minutes per day and counts sessions without undo rows", () => {
    const stats = weekStats(
      "2026-12-07",
      [
        entry({ minutes: 60, effortRating: 4 }),
        entry({ minutes: -30 }),
        entry({ loggedOn: "2026-12-09", minutes: 30, source: "focus", effortRating: 2 }),
        entry({ loggedOn: "2026-12-14", minutes: 90 }),
      ],
      [
        { dueDate: "2026-12-10", completedAt: "2026-12-09T05:00:00Z", estimatedMinutes: 240, completedMinutes: 180 },
        { dueDate: "2026-12-08", completedAt: "2026-12-09T05:00:00Z", estimatedMinutes: 60, completedMinutes: 60 },
        { dueDate: "2026-12-20", completedAt: null, estimatedMinutes: 60, completedMinutes: 0 },
      ],
      (timestamp) => timestamp.slice(0, 10),
    );
    expect(stats.minutesByDay.slice(0, 3).map((day) => day.minutes)).toEqual([0, 30, 30]);
    expect(stats.totalMinutes).toBe(60);
    expect(stats.sessions).toBe(2);
    expect(stats.focusSessions).toBe(1);
    expect(stats.averageEffort).toBe(3);
    expect(stats.tasksFinished).toBe(2);
    expect(stats.tasksFinishedOnTime).toBe(1);
    expect(stats.minutesSavedOnFinished).toBe(60);
  });

  it("lists recent week starts newest first", () => {
    expect(recentWeekStarts("2026-12-10", 3)).toEqual(["2026-12-07", "2026-11-30", "2026-11-23"]);
  });
});
