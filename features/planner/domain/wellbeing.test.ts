import { describe, expect, it } from "vitest";
import { buildSchedule } from "./schedule";
import { personalWeights, sessionBlocks, summarizeHabits, wellbeingAlerts, type ProgressEntry } from "./wellbeing";

const today = "2026-12-10";

function entry(overrides: Partial<ProgressEntry>): ProgressEntry {
  return { minutes: 30, difficulty: 3, effortRating: null, loggedOn: today, ...overrides };
}

describe("sessionBlocks", () => {
  it("puts a break between focus blocks and none after the last", () => {
    expect(sessionBlocks(75, 30, 5)).toEqual([
      { kind: "focus", minutes: 30 },
      { kind: "break", minutes: 5, long: false },
      { kind: "focus", minutes: 30 },
      { kind: "break", minutes: 5, long: false },
      { kind: "focus", minutes: 15 },
    ]);
  });

  it("makes every fourth break a long one", () => {
    const breaks = sessionBlocks(150, 30, 5).filter((block) => block.kind === "break");
    expect(breaks.map((block) => block.minutes)).toEqual([5, 5, 5, 15]);
  });
});

describe("habits", () => {
  it("learns felt effort per difficulty only after three ratings", () => {
    const habits = summarizeHabits(
      [
        entry({ difficulty: 3, effortRating: 5 }),
        entry({ difficulty: 3, effortRating: 4 }),
        entry({ difficulty: 3, effortRating: 5 }),
        entry({ difficulty: 2, effortRating: 1 }),
      ],
      today,
    );
    expect(habits.feltByDifficulty).toEqual({ 3: 14 / 3 });
    expect(habits.ratedSessions).toBe(4);
  });

  it("weighs a difficulty heavier when it keeps feeling heavier, within limits", () => {
    const habits = summarizeHabits(
      [5, 5, 5].map((rating) => entry({ difficulty: 3, effortRating: rating })),
      today,
    );
    const weights = personalWeights(habits);
    expect(weights[3]).toBe(1.2); // 1 x (1 + 0.1 x (5 - 3))
    expect(weights[1]).toBe(0.8); // no ratings, default kept
  });

  it("feeds learned weights into the workload score", () => {
    const deadlines = [{ id: "a", title: "A", dueDate: "2026-12-12", estimatedMinutes: 480, completedMinutes: 0, difficulty: 3 as const, status: "todo" as const }];
    const settings = { workDays: [1, 2, 3, 4, 5, 6] as const, defaultWeeklyMinutes: 960, weeklyOverrides: {} };
    const plain = buildSchedule({ today: "2026-12-07", deadlines, settings: { ...settings, workDays: [...settings.workDays] } });
    const learned = buildSchedule({
      today: "2026-12-07",
      deadlines,
      settings: { ...settings, workDays: [...settings.workDays], difficultyWeights: { 1: 0.8, 2: 0.9, 3: 1.2, 4: 1.2, 5: 1.4 } },
    });
    expect(learned.weeks[0].scheduledMinutes).toBe(plain.weeks[0].scheduledMinutes);
    expect(learned.weeks[0].score!).toBeGreaterThan(plain.weeks[0].score!);
  });

  it("compares the last seven days with the seven before", () => {
    const habits = summarizeHabits(
      [
        entry({ loggedOn: "2026-12-09", minutes: 60, effortRating: 4 }),
        entry({ loggedOn: "2026-12-01", minutes: 90, effortRating: 2 }),
      ],
      today,
    );
    expect(habits.lastWeekMinutes).toBe(60);
    expect(habits.weekBeforeMinutes).toBe(90);
    expect(habits.lastWeekEffort).toBe(4);
    expect(habits.weekBeforeEffort).toBe(2);
  });
});

describe("wellbeingAlerts", () => {
  const habits = summarizeHabits([], today);

  it("warns about a heavy day, an overloaded week, unplanned work and a heavy streak", () => {
    const alerts = wellbeingAlerts({
      today,
      days: [
        { date: "2026-12-10", score: 116 },
        { date: "2026-12-11", score: 95 },
        { date: "2026-12-12", score: 92 },
      ],
      weeks: [{ weekStart: "2026-12-07", score: 104 }],
      workDays: [1, 2, 3, 4, 5, 6],
      unplannedMinutes: 90,
      habits,
    });
    expect(alerts.map((alert) => alert.kind)).toEqual(["heavy_today", "overloaded_week", "unplanned_work", "heavy_streak"]);
  });

  it("notices when sessions start to feel heavier and when there is no rest day", () => {
    const alerts = wellbeingAlerts({
      today,
      days: [],
      weeks: [],
      workDays: [1, 2, 3, 4, 5, 6, 7],
      unplannedMinutes: 0,
      habits: { ...habits, lastWeekEffort: 4, weekBeforeEffort: 2.5 },
    });
    expect(alerts).toEqual([{ kind: "feeling_heavier", from: 2.5, to: 4 }, { kind: "no_rest_day" }]);
  });

  it("stays quiet on a comfortable plan", () => {
    expect(
      wellbeingAlerts({ today, days: [{ date: today, score: 50 }], weeks: [{ weekStart: "2026-12-07", score: 60 }], workDays: [1, 2, 3, 4, 5], unplannedMinutes: 0, habits }),
    ).toEqual([]);
  });
});
