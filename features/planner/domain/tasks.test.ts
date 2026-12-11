import { describe, expect, it } from "vitest";
import { compareTasks, isFinished, scoreStatus, taskPriority, workloadScore, type TaskFacts } from "./tasks";

const today = "2026-12-10";

function task(overrides: Partial<TaskFacts>): TaskFacts {
  return {
    id: "t1",
    dueDate: "2026-12-20",
    difficulty: 3,
    status: "todo",
    estimatedMinutes: 120,
    completedMinutes: 0,
    ...overrides,
  };
}

describe("taskPriority", () => {
  it("is high when due within three days or overdue", () => {
    expect(taskPriority(task({ dueDate: "2026-12-13" }), today)).toEqual({
      level: "high",
      reasons: ["due_soon"],
      daysLeft: 3,
    });
    expect(taskPriority(task({ dueDate: "2026-12-09" }), today).reasons).toEqual(["overdue"]);
  });

  it("is high for a hard task due this week, medium for an easy one", () => {
    expect(taskPriority(task({ dueDate: "2026-12-16", difficulty: 4 }), today).level).toBe("high");
    expect(taskPriority(task({ dueDate: "2026-12-16", difficulty: 2 }), today).level).toBe("medium");
  });

  it("is medium for a hard task far away and low otherwise", () => {
    expect(taskPriority(task({ dueDate: "2027-01-10", difficulty: 5 }), today)).toMatchObject({
      level: "medium",
      reasons: ["hard"],
    });
    expect(taskPriority(task({ dueDate: "2027-01-10" }), today)).toMatchObject({
      level: "low",
      reasons: [],
    });
  });
});

describe("ordering and completion", () => {
  it("sorts by due date, then harder first", () => {
    const tasks = [
      task({ id: "late", dueDate: "2026-12-30", difficulty: 5 }),
      task({ id: "easy", difficulty: 1 }),
      task({ id: "hard", difficulty: 5 }),
    ];
    expect([...tasks].sort(compareTasks).map((t) => t.id)).toEqual(["hard", "easy", "late"]);
  });

  it("treats the Done column and full progress as finished", () => {
    expect(isFinished(task({ status: "done" }))).toBe(true);
    expect(isFinished(task({ completedMinutes: 120 }))).toBe(true);
    expect(isFinished(task({ status: "doing", completedMinutes: 60 }))).toBe(false);
  });
});

describe("workload score", () => {
  it("is the share of free time, uncapped, with the landing thresholds", () => {
    expect(workloadScore(480, 960)).toBe(50);
    expect(workloadScore(1200, 960)).toBe(125);
    expect(workloadScore(100, null)).toBeNull();
    expect(scoreStatus(70)).toBe("comfortable");
    expect(scoreStatus(71)).toBe("busy");
    expect(scoreStatus(100)).toBe("busy");
    expect(scoreStatus(101)).toBe("overload");
  });
});
