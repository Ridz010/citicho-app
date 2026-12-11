import { describe, expect, it } from "vitest";
import { buildConsultPrompt, normalizeConsultReply, type ConsultFacts } from "./consult";
import { buildManyDraftsPrompt, draftLimits, normalizeTaskDrafts } from "./drafts";
import { cleanExtractedText, detectFileKind } from "./file-kind";
import { normalizeRoadmap } from "./roadmap";

const today = "2026-12-10";
const bytes = (...values: number[]) => new Uint8Array([...values, ...new Array(16).fill(0x20)]);

describe("normalizeTaskDrafts", () => {
  it("keeps each task with its own due date, difficulty and reason", () => {
    const drafts = normalizeTaskDrafts(
      {
        tasks: [
          { title: "Laporan basis data", description: "Bab 1 sampai 3", dueDate: "2026-12-11", estimatedHours: 6, difficulty: 4, difficultyReason: "Ada query  kompleks — dan ERD", notes: [] },
          { title: "Kuis kalkulus", description: "", dueDate: "2026-12-14T00:00:00Z", estimatedHours: null, difficulty: 3, difficultyReason: "", notes: ["a", "b", "c"] },
        ],
      },
      { today },
    );
    expect(drafts).toHaveLength(2);
    expect(drafts![0]).toMatchObject({ dueDate: "2026-12-11", estimatedHours: 6, difficulty: 4 });
    expect(drafts![0].difficultyReason).toBe("Ada query kompleks, dan ERD");
    expect(drafts![1]).toMatchObject({ dueDate: "2026-12-14", estimatedHours: null });
    expect(drafts![1].notes).toHaveLength(2);
  });

  it("drops tasks without a title, past dates and caps the count", () => {
    const many = Array.from({ length: 14 }, (_, i) => ({ title: `T${i}`, dueDate: "2026-12-01", estimatedHours: 2, difficulty: 3 }));
    const drafts = normalizeTaskDrafts({ tasks: [{ title: "  " }, ...many] }, { today });
    expect(drafts).toHaveLength(draftLimits.maxTasks - 1);
    expect(drafts!.every((draft) => draft.dueDate === null)).toBe(true);
  });

  it("returns null when nothing usable came back", () => {
    expect(normalizeTaskDrafts({ tasks: [] }, { today })).toBeNull();
    expect(normalizeTaskDrafts({ nope: 1 }, { today })).toBeNull();
  });

  it("tells the model about files and the date rules", () => {
    const prompt = buildManyDraftsPrompt({ today, timeZone: "Asia/Jakarta", language: "id", source: "file" });
    expect(prompt).toContain("assignment sheet");
    expect(prompt).toContain(today);
    expect(prompt).toContain("Indonesian");
  });
});

describe("normalizeRoadmap", () => {
  it("cleans numbering and keeps the order", () => {
    const steps = normalizeRoadmap({
      steps: [
        { title: "1. Baca rubrik", minutes: 30 },
        { title: "2) Kumpulkan sumber", minutes: "90" },
        { title: "", minutes: 10 },
      ],
    });
    expect(steps).toEqual([
      { title: "Baca rubrik", minutes: 30 },
      { title: "Kumpulkan sumber", minutes: 90 },
    ]);
  });

  it("needs at least two steps and keeps at most eight", () => {
    expect(normalizeRoadmap({ steps: [{ title: "Satu", minutes: 30 }] })).toBeNull();
    const long = normalizeRoadmap({ steps: Array.from({ length: 12 }, (_, i) => ({ title: `S${i}`, minutes: 30 })) });
    expect(long).toHaveLength(8);
  });
});

describe("consult", () => {
  const facts: ConsultFacts = {
    today,
    weeklyFreeHours: 10,
    focusMinutes: 30,
    breakMinutes: 5,
    weeks: [],
    tasks: [],
    habits: {
      ratedSessions: 0,
      feltEffortByDifficulty: {},
      busiestWeekdays: [],
      hoursLastSevenDays: 0,
      hoursSevenDaysBefore: 0,
      feltEffortLastSevenDays: null,
      feltEffortSevenDaysBefore: null,
    },
    alerts: [],
  };

  it("puts the facts in the prompt", () => {
    expect(buildConsultPrompt(facts, "en")).toContain('"weeklyFreeHours":10');
  });

  it("keeps line breaks but removes em dashes", () => {
    expect(normalizeConsultReply({ reply: "Mulai dari laporan — yang paling dekat.\n\n\n- Senin: 2 jam" })).toBe(
      "Mulai dari laporan, yang paling dekat.\n\n- Senin: 2 jam",
    );
    expect(normalizeConsultReply({ reply: "   " })).toBeNull();
  });
});

describe("detectFileKind", () => {
  it("trusts the bytes, not the name", () => {
    expect(detectFileKind("tugas.pdf", bytes(0x25, 0x50, 0x44, 0x46))).toBe("pdf");
    expect(detectFileKind("foto.txt", bytes(0x89, 0x50, 0x4e, 0x47))).toBe("png");
    expect(detectFileKind("x.jpg", bytes(0xff, 0xd8, 0xff))).toBe("jpeg");
    expect(detectFileKind("soal.docx", bytes(0x50, 0x4b, 0x03, 0x04))).toBe("docx");
    expect(detectFileKind("arsip.zip", bytes(0x50, 0x4b, 0x03, 0x04))).toBeNull();
  });

  it("accepts text only with a text extension and no NUL bytes", () => {
    const text = new TextEncoder().encode("Tugas 1: esai");
    expect(detectFileKind("catatan.md", text)).toBe("text");
    expect(detectFileKind("program.exe", text)).toBeNull();
    expect(detectFileKind("catatan.txt", new Uint8Array([0x41, 0x00, 0x42]))).toBeNull();
  });

  it("recognises webp by both markers", () => {
    const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50]);
    expect(detectFileKind("a.webp", webp)).toBe("webp");
  });
});

describe("cleanExtractedText", () => {
  it("collapses spacing and blank lines and cuts to length", () => {
    expect(cleanExtractedText("A  \t b\r\n\r\n\r\n\r\nC  ", 100)).toBe("A b\n\nC");
    expect(cleanExtractedText("abcdef", 3)).toBe("abc");
  });
});
