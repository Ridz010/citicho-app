import { describe, expect, it } from "vitest";
import {
  groupTaskInputSchema,
  memberShares,
  partActions,
  partsPayload,
  personalTaskTitle,
  sortTasks,
  taskProgress,
  type GroupTaskPart,
} from "./group-tasks";

const part = (overrides: Partial<GroupTaskPart>): GroupTaskPart => ({
  id: "p",
  position: 0,
  title: "Bab 1",
  estimatedMinutes: 120,
  completedMinutes: 0,
  status: "open",
  assigneeId: null,
  deadlineId: null,
  ...overrides,
});

describe("groupTaskInputSchema", () => {
  const valid = { title: "Laporan", dueDate: "2026-12-20", difficulty: 3, parts: [{ title: "Bab 1", hours: 2 }] };

  it("accepts a task with one to twelve parts", () => {
    expect(groupTaskInputSchema.safeParse(valid).success).toBe(true);
    const twelve = Array.from({ length: 12 }, (_, index) => ({ title: `Bab ${index}`, hours: 1 }));
    expect(groupTaskInputSchema.safeParse({ ...valid, parts: twelve }).success).toBe(true);
  });

  it("rejects no parts, too many parts and empty part titles", () => {
    expect(groupTaskInputSchema.safeParse({ ...valid, parts: [] }).success).toBe(false);
    const thirteen = Array.from({ length: 13 }, () => ({ title: "x", hours: 1 }));
    expect(groupTaskInputSchema.safeParse({ ...valid, parts: thirteen }).success).toBe(false);
    expect(groupTaskInputSchema.safeParse({ ...valid, parts: [{ title: "  ", hours: 1 }] }).success).toBe(false);
  });

  it("rejects parts under half an hour or over the personal task limit", () => {
    expect(groupTaskInputSchema.safeParse({ ...valid, parts: [{ title: "a", hours: 0.25 }] }).success).toBe(false);
    expect(groupTaskInputSchema.safeParse({ ...valid, parts: [{ title: "a", hours: 101 }] }).success).toBe(false);
  });
});

describe("partsPayload", () => {
  it("rounds hours onto the 30-minute grid, like a personal task", () => {
    expect(partsPayload([{ title: "a", hours: 1.2 }, { title: "b", hours: 0.5 }])).toEqual([
      { title: "a", minutes: 60 },
      { title: "b", minutes: 30 },
    ]);
  });
});

describe("personalTaskTitle", () => {
  it("puts the part first and the task after it", () => {
    expect(personalTaskTitle("Bab 2", "Laporan Basis Data")).toBe("Bab 2 · Laporan Basis Data");
  });

  it("stays within the personal title limit", () => {
    const title = personalTaskTitle("a".repeat(100), "b".repeat(100));
    expect(title.length).toBeLessThanOrEqual(120);
    expect(title.endsWith("…")).toBe(true);
  });
});

describe("taskProgress", () => {
  it("counts minutes, with a done part as its full estimate", () => {
    const progress = taskProgress({
      parts: [
        part({ status: "done", completedMinutes: 60 }),
        part({ status: "claimed", assigneeId: "a", completedMinutes: 60 }),
        part({}),
      ],
    });
    expect(progress).toMatchObject({ estimatedMinutes: 360, completedMinutes: 180, percent: 50, open: 1, claimed: 1, done: 1, finished: false });
  });

  it("is finished only when every part is done", () => {
    expect(taskProgress({ parts: [part({ status: "done" }), part({ status: "done" })] }).finished).toBe(true);
    expect(taskProgress({ parts: [] }).finished).toBe(false);
  });
});

describe("sortTasks", () => {
  it("puts unfinished tasks first by due date, finished ones last", () => {
    const tasks = [
      { id: "done", dueDate: "2026-12-12", createdAt: "1", parts: [part({ status: "done" })] },
      { id: "late", dueDate: "2026-12-30", createdAt: "1", parts: [part({})] },
      { id: "soon", dueDate: "2026-12-15", createdAt: "1", parts: [part({})] },
    ];
    expect(sortTasks(tasks).map((task) => task.id)).toEqual(["soon", "late", "done"]);
  });
});

describe("memberShares", () => {
  it("lists every member, including those who took nothing", () => {
    const shares = memberShares(
      [{ parts: [part({ status: "claimed", assigneeId: "a", completedMinutes: 30 }), part({ status: "done", assigneeId: "a" }), part({})] }],
      ["a", "b"],
    );
    expect(shares).toEqual([
      { userId: "a", heldMinutes: 240, doneMinutes: 150, parts: 2 },
      { userId: "b", heldMinutes: 0, doneMinutes: 0, parts: 0 },
    ]);
  });
});

describe("partActions", () => {
  const base = { meId: "me", isOwner: false, isCreator: false, overdue: false, partCount: 2 };

  it("lets anyone take an open part, unless the task is overdue", () => {
    expect(partActions(part({}), base).claim).toBe(true);
    expect(partActions(part({}), { ...base, overdue: true }).claim).toBe(false);
  });

  it("lets only the holder release, and an owner unassign someone else", () => {
    const mine = part({ status: "claimed", assigneeId: "me" });
    const theirs = part({ status: "claimed", assigneeId: "them" });
    expect(partActions(mine, base)).toMatchObject({ release: true, unassign: false, openPersonal: true });
    expect(partActions(theirs, base)).toMatchObject({ release: false, unassign: false, openPersonal: false });
    expect(partActions(theirs, { ...base, isOwner: true }).unassign).toBe(true);
  });

  it("removes only open parts, by the creator or an owner, never the last one", () => {
    expect(partActions(part({}), { ...base, isCreator: true }).remove).toBe(true);
    expect(partActions(part({}), base).remove).toBe(false);
    expect(partActions(part({}), { ...base, isOwner: true, partCount: 1 }).remove).toBe(false);
    expect(partActions(part({ status: "claimed", assigneeId: "x" }), { ...base, isOwner: true }).remove).toBe(false);
  });

  it("edits only open parts, by the creator or an owner", () => {
    expect(partActions(part({}), { ...base, isCreator: true }).edit).toBe(true);
    expect(partActions(part({}), base).edit).toBe(false);
    expect(partActions(part({ status: "claimed", assigneeId: "x" }), { ...base, isOwner: true }).edit).toBe(false);
  });
});
