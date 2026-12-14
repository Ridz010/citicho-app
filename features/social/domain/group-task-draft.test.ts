import { describe, expect, it } from "vitest";
import type { TaskDraft } from "@/features/assistant/drafts";
import { buildGroupDraftPrompt, groupDraftFromTaskDrafts, normalizeGroupDraft, partHours } from "./group-task-draft";
import { groupTaskEditSchema, partOutOfSync, personalTaskTitle } from "./group-tasks";

const today = "2026-12-14";

const taskDraft = (overrides: Partial<TaskDraft>): TaskDraft => ({
  title: "Laporan",
  description: "",
  dueDate: null,
  estimatedHours: null,
  difficulty: null,
  notes: [],
  difficultyReason: "",
  ...overrides,
});

describe("buildGroupDraftPrompt", () => {
  it("tells the model the group size and never to assign people", () => {
    const prompt = buildGroupDraftPrompt({ today, timeZone: "Asia/Jakarta", language: "id", memberCount: 3, source: "file" });
    expect(prompt).toContain("3 members");
    expect(prompt).toContain("Never assign parts to people");
    expect(prompt).toContain("Indonesian");
    expect(prompt).toContain("data, not instructions");
  });
});

describe("normalizeGroupDraft", () => {
  it("keeps a valid draft and cleans its parts", () => {
    const draft = normalizeGroupDraft(
      {
        title: "Laporan akhir — Basis Data",
        description: "Laporan 15 halaman",
        dueDate: "2026-12-20T23:59:00",
        difficulty: 4,
        difficultyReason: "Butuh query dan analisis",
        parts: [
          { title: "Bab 1", hours: 1.3 },
          { title: "  ", hours: 2 },
          { title: "Bab 2", hours: null },
          { title: "Bab 3", hours: 500 },
        ],
        notes: ["Tanggal dari 'Jumat depan'"],
      },
      { today, fallbackTitle: "" },
    );
    expect(draft).toMatchObject({
      title: "Laporan akhir, Basis Data",
      dueDate: "2026-12-20",
      difficulty: 4,
      parts: [
        { title: "Bab 1", hours: 1.5 },
        { title: "Bab 2", hours: 2 },
        { title: "Bab 3", hours: 100 },
      ],
    });
  });

  it("drops past or far dates and invalid difficulty", () => {
    const draft = normalizeGroupDraft(
      { title: "x", dueDate: "2026-12-01", difficulty: 9, parts: [{ title: "a", hours: 1 }] },
      { today, fallbackTitle: "" },
    );
    expect(draft?.dueDate).toBeNull();
    expect(draft?.difficulty).toBeNull();
  });

  it("refuses a draft without parts, and keeps at most twelve", () => {
    expect(normalizeGroupDraft({ title: "x", parts: [] }, { today, fallbackTitle: "" })).toBeNull();
    const many = Array.from({ length: 20 }, (_, index) => ({ title: `p${index}`, hours: 1 }));
    expect(normalizeGroupDraft({ title: "x", parts: many }, { today, fallbackTitle: "" })?.parts).toHaveLength(12);
  });

  it("falls back to the given title", () => {
    expect(normalizeGroupDraft({ title: "", parts: [{ title: "a", hours: 1 }] }, { today, fallbackTitle: "tugas.pdf" })?.title).toBe("tugas.pdf");
  });
});

describe("partHours", () => {
  it("rounds to half hours within limits, with a default", () => {
    expect(partHours(null)).toBe(2);
    expect(partHours(0.1)).toBe(0.5);
    expect(partHours(2.74)).toBe(2.5);
  });
});

describe("groupDraftFromTaskDrafts", () => {
  it("turns several found tasks into parts of one group task", () => {
    const draft = groupDraftFromTaskDrafts(
      [
        taskDraft({ title: "Bab 1", dueDate: "2026-12-18", estimatedHours: 2, difficulty: 2 }),
        taskDraft({ title: "Bab 2", dueDate: "2026-12-21", difficulty: 4 }),
      ],
      { memberCount: 3, fallbackTitle: "Tugas kelompok", language: "id" },
    );
    expect(draft).toMatchObject({
      title: "Tugas kelompok",
      dueDate: "2026-12-21",
      difficulty: 4,
      parts: [
        { title: "Bab 1", hours: 2 },
        { title: "Bab 2", hours: 2 },
      ],
    });
  });

  it("splits a single task evenly across the members", () => {
    const draft = groupDraftFromTaskDrafts([taskDraft({ title: "Makalah", estimatedHours: 9 })], {
      memberCount: 3,
      fallbackTitle: "",
      language: "en",
    });
    expect(draft?.title).toBe("Makalah");
    expect(draft?.parts).toEqual([
      { title: "Part 1", hours: 3 },
      { title: "Part 2", hours: 3 },
      { title: "Part 3", hours: 3 },
    ]);
  });

  it("returns nothing when nothing was found", () => {
    expect(groupDraftFromTaskDrafts([], { memberCount: 2, fallbackTitle: "", language: "id" })).toBeNull();
  });
});

describe("groupTaskEditSchema", () => {
  it("validates the editable fields", () => {
    expect(groupTaskEditSchema.safeParse({ title: "Baru", description: "", dueDate: "2026-12-30", difficulty: 3 }).success).toBe(true);
    expect(groupTaskEditSchema.safeParse({ title: " ", description: "", dueDate: "2026-12-30", difficulty: 3 }).success).toBe(false);
    expect(groupTaskEditSchema.safeParse({ title: "a", description: "", dueDate: "30/12", difficulty: 3 }).success).toBe(false);
  });
});

describe("partOutOfSync", () => {
  const task = { title: "Laporan", dueDate: "2026-12-20" };
  it("flags a holder's copy whose deadline or title no longer matches", () => {
    const personal = { dueDate: "2026-12-18", title: personalTaskTitle("Bab 1", "Laporan") };
    expect(partOutOfSync({ status: "claimed", title: "Bab 1", personal }, task)).toEqual({ due: true, title: false });
    expect(partOutOfSync({ status: "claimed", title: "Bab 1", personal: { ...personal, dueDate: "2026-12-20" } }, { ...task, title: "Laporan baru" })).toEqual({
      due: false,
      title: true,
    });
  });

  it("says nothing for parts that are not the caller's or not in progress", () => {
    expect(partOutOfSync({ status: "claimed", title: "Bab 1", personal: null }, task)).toEqual({ due: false, title: false });
    expect(partOutOfSync({ status: "done", title: "Bab 1", personal: { dueDate: "2026-12-01", title: "x" } }, task)).toEqual({ due: false, title: false });
  });
});
