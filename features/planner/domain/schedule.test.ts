import { describe, expect, it } from "vitest";
import {
  addDays,
  daysBetween,
  isIsoDate,
  isoWeekday,
  startOfWeek,
  todayIn,
} from "./dates";
import {
  buildSchedule,
  dailyCapacities,
  remainingMinutes,
  type CapacitySettings,
  type PlannerDeadline,
} from "./schedule";

const monday = "2026-12-07";

const settings: CapacitySettings = {
  workDays: [1, 2, 3, 4, 5, 6],
  defaultWeeklyMinutes: 960,
  weeklyOverrides: {},
};

function deadline(overrides: Partial<PlannerDeadline>): PlannerDeadline {
  return {
    id: "d1",
    title: "Basis Data",
    dueDate: "2026-12-12",
    estimatedMinutes: 360,
    completedMinutes: 0,
    difficulty: 3,
    status: "todo",
    ...overrides,
  };
}

function minutesOn(schedule: ReturnType<typeof buildSchedule>, id: string) {
  return schedule.days
    .flatMap((day) => day.allocations)
    .filter((allocation) => allocation.deadlineId === id)
    .reduce((sum, allocation) => sum + allocation.minutes, 0);
}

describe("dates", () => {
  it("reads ISO weekdays and week starts", () => {
    expect(isoWeekday("2026-12-10")).toBe(4);
    expect(isoWeekday("2026-12-13")).toBe(7);
    expect(startOfWeek("2026-12-13")).toBe(monday);
    expect(startOfWeek(monday)).toBe(monday);
  });

  it("rejects dates that do not exist", () => {
    expect(isIsoDate("2026-02-30")).toBe(false);
    expect(isIsoDate("2026-2-3")).toBe(false);
    expect(isIsoDate("2028-02-29")).toBe(true);
  });

  it("adds days across month and year ends", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(daysBetween("2026-12-07", "2026-12-12")).toBe(5);
  });

  it("finds today in a time zone", () => {
    const lateUtc = new Date("2026-12-09T20:00:00Z");
    expect(todayIn("Asia/Jakarta", lateUtc)).toBe("2026-12-10");
    expect(todayIn("UTC", lateUtc)).toBe("2026-12-09");
  });
});

describe("dailyCapacities", () => {
  it("splits a week evenly over work days, extra slots first", () => {
    const capacities = dailyCapacities(settings, monday);
    expect([...capacities.values()]).toEqual([180, 180, 150, 150, 150, 150]);
    expect(capacities.has("2026-12-13")).toBe(false);
  });

  it("prefers a weekly override over the default", () => {
    const capacities = dailyCapacities(
      { ...settings, weeklyOverrides: { [monday]: 360 } },
      monday,
    );
    expect([...capacities.values()].reduce((a, b) => a + b, 0)).toBe(360);
  });
});

describe("buildSchedule", () => {
  it("spreads a six-hour task over the days before it is due", () => {
    const schedule = buildSchedule({
      today: monday,
      deadlines: [deadline({})],
      settings,
    });
    const perDay = schedule.days
      .slice(0, 6)
      .map((day) => day.allocations[0]?.minutes ?? 0);

    expect(perDay).toEqual([90, 90, 60, 60, 60, 0]);
    expect(schedule.unallocated).toEqual([]);
  });

  it("plans the earliest deadline first and breaks ties by id", () => {
    const schedule = buildSchedule({
      today: monday,
      deadlines: [
        deadline({ id: "b", dueDate: "2026-12-08", estimatedMinutes: 180 }),
        deadline({ id: "a", dueDate: "2026-12-08", estimatedMinutes: 180 }),
      ],
      settings,
    });

    expect(schedule.days[0].allocations).toEqual([
      { deadlineId: "a", minutes: 180 },
    ]);
    expect(schedule.unallocated).toEqual([
      { deadlineId: "b", minutes: 180, reason: "not_enough_time" },
    ]);
  });

  it("reports overdue work instead of planning it", () => {
    const schedule = buildSchedule({
      today: monday,
      deadlines: [deadline({ dueDate: monday })],
      settings,
    });
    expect(schedule.unallocated).toEqual([
      { deadlineId: "d1", minutes: 360, reason: "overdue" },
    ]);
  });

  it("asks for capacity when none is set", () => {
    const schedule = buildSchedule({
      today: monday,
      deadlines: [deadline({})],
      settings: { ...settings, defaultWeeklyMinutes: null },
    });
    expect(schedule.unallocated[0].reason).toBe("capacity_missing");
    expect(schedule.weeks[0].status).toBeNull();
  });

  it("only plans the minutes that are still left", () => {
    const schedule = buildSchedule({
      today: monday,
      deadlines: [
        deadline({ id: "half", completedMinutes: 180 }),
        deadline({ id: "done", completedMinutes: 360 }),
      ],
      settings,
    });
    expect(minutesOn(schedule, "half")).toBe(180);
    expect(minutesOn(schedule, "done")).toBe(0);
  });

  it("never loses minutes: planned plus unplanned equals what is left", () => {
    const deadlines = [
      deadline({ id: "a", dueDate: "2026-12-09", estimatedMinutes: 600 }),
      deadline({ id: "b", dueDate: "2026-12-15", estimatedMinutes: 1200, completedMinutes: 120 }),
      deadline({ id: "c", dueDate: "2026-12-30", estimatedMinutes: 300 }),
    ];
    const schedule = buildSchedule({ today: monday, deadlines, settings });

    for (const item of deadlines) {
      const unplanned = schedule.unallocated
        .filter((entry) => entry.deadlineId === item.id)
        .reduce((sum, entry) => sum + entry.minutes, 0);
      expect(minutesOn(schedule, item.id) + unplanned).toBe(remainingMinutes(item));
    }
    for (const day of schedule.days) {
      expect(day.scheduledMinutes).toBeLessThanOrEqual(day.capacityMinutes);
    }
  });

  it("marks a week Overload when its work does not fit", () => {
    const schedule = buildSchedule({
      today: monday,
      deadlines: [deadline({ dueDate: "2026-12-13", estimatedMinutes: 1200 })],
      settings,
    });
    const week = schedule.weeks[0];

    expect(week.scheduledMinutes).toBe(960);
    expect(week.loadMinutes).toBe(1200);
    expect(week.status).toBe("overload");
  });

  it("covers at least four whole weeks", () => {
    const schedule = buildSchedule({
      today: "2026-12-10",
      deadlines: [],
      settings,
    });
    expect(schedule.weeks.map((week) => week.weekStart)).toEqual([
      "2026-12-07",
      "2026-12-14",
      "2026-12-21",
      "2026-12-28",
    ]);
    expect(schedule.days[0].date).toBe("2026-12-10");
  });
});

describe("difficulty and board status in the schedule", () => {
  it("plans the harder task first when two are due the same day", () => {
    // 180 min a week over six work days: 30 min a day, five days before Saturday.
    const tight = { ...settings, defaultWeeklyMinutes: 180 };
    const schedule = buildSchedule({
      today: monday,
      deadlines: [
        deadline({ id: "a-easy", difficulty: 1, estimatedMinutes: 120 }),
        deadline({ id: "b-hard", difficulty: 5, estimatedMinutes: 120 }),
      ],
      settings: tight,
    });

    expect(minutesOn(schedule, "b-hard")).toBe(120);
    expect(minutesOn(schedule, "a-easy")).toBe(30);
    expect(schedule.unallocated).toEqual([
      { deadlineId: "a-easy", minutes: 90, reason: "not_enough_time" },
    ]);
  });

  it("leaves tasks on the Done column out of the plan", () => {
    const schedule = buildSchedule({
      today: monday,
      deadlines: [deadline({ status: "done", completedMinutes: 60 })],
      settings,
    });
    expect(minutesOn(schedule, "d1")).toBe(0);
    expect(schedule.unallocated).toEqual([]);
  });

  it("weighs hard work heavier in the score but never plans past free time", () => {
    const easy = buildSchedule({
      today: monday,
      deadlines: [deadline({ estimatedMinutes: 480, difficulty: 1 })],
      settings,
    });
    const hard = buildSchedule({
      today: monday,
      deadlines: [deadline({ estimatedMinutes: 480, difficulty: 5 })],
      settings,
    });

    expect(easy.weeks[0].scheduledMinutes).toBe(hard.weeks[0].scheduledMinutes);
    expect(easy.weeks[0].score).toBe(40); // 480 x 0.8 / 960
    expect(hard.weeks[0].score).toBe(70); // 480 x 1.4 / 960
    for (const day of hard.days) {
      expect(day.scheduledMinutes).toBeLessThanOrEqual(day.capacityMinutes);
    }
  });

  it("has no score without free time", () => {
    const schedule = buildSchedule({
      today: monday,
      deadlines: [deadline({})],
      settings: { ...settings, defaultWeeklyMinutes: null },
    });
    expect(schedule.weeks[0].score).toBeNull();
    expect(schedule.weeks[0].status).toBeNull();
  });
});
