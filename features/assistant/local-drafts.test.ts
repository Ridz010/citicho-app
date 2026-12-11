import { describe, expect, it } from "vitest";
import { draftTasksLocally, findDueDate, findHours, guessDifficulty } from "./local-drafts";

// 2026-12-11 is a Friday.
const today = "2026-12-11";

describe("findDueDate", () => {
  it.each([
    ["kumpul 2026-12-20", "2026-12-20"],
    ["dikumpulkan 20 Desember", "2026-12-20"],
    ["due December 20, 2026", "2026-12-20"],
    ["deadline 5 Jan", "2027-01-05"],
    ["paling lambat 20/12", "2026-12-20"],
    ["batas 03-01-2027", "2027-01-03"],
    ["tanggal 20", "2026-12-20"],
    ["tanggal 5", "2027-01-05"],
    ["kumpul Senin", "2026-12-14"],
    ["kumpul Jumat", "2026-12-18"],
    ["Kamis depan", "2026-12-17"],
    ["next Monday", "2026-12-14"],
    ["kumpul besok", "2026-12-12"],
    ["hari Minggu", "2026-12-13"],
  ])("reads %s", (text, expected) => {
    expect(findDueDate(text, today)?.date).toBe(expected);
  });

  it("does not read chapter ranges or weeks as dates", () => {
    expect(findDueDate("Kuis bab 4-5", today)).toBeNull();
    expect(findDueDate("Kerjakan minggu depan", today)).toBeNull();
    expect(findDueDate("Esai 1.500 kata", today)).toBeNull();
  });
});

describe("findHours and guessDifficulty", () => {
  it("reads hours and minutes", () => {
    expect(findHours("kira-kira 6 jam")?.hours).toBe(6);
    expect(findHours("butuh 2,5 jam")?.hours).toBe(2.5);
    expect(findHours("90 menit")?.hours).toBe(1.5);
    expect(findHours("bab 4")).toBeNull();
  });

  it("names the word behind the difficulty", () => {
    expect(guessDifficulty("Laporan praktikum fisika")).toEqual({ level: 4, word: "laporan" });
    expect(guessDifficulty("Kuis kalkulus")).toEqual({ level: 2, word: "kuis" });
    expect(guessDifficulty("Draft skripsi bab 1").level).toBe(5);
    expect(guessDifficulty("Tugas PKN")).toEqual({ level: 3, word: null });
  });
});

describe("draftTasksLocally", () => {
  it("turns a numbered assignment sheet into one row per item", () => {
    const sheet = [
      "TUGAS MINGGU 14 - BASIS DATA",
      "1. Laporan praktikum normalisasi, dikumpulkan 18 Desember 2026. Perkiraan 6 jam.",
      "   Sertakan diagram ERD.",
      "2. Kuis bab 4-5 pada hari Senin",
      "3. Esai 1.500 kata tentang indeks, deadline 20/12",
    ].join("\n");
    const drafts = draftTasksLocally(sheet, { today, language: "id" });

    expect(drafts).toHaveLength(3);
    expect(drafts[0]).toMatchObject({
      title: "Laporan praktikum normalisasi",
      dueDate: "2026-12-18",
      estimatedHours: 6,
      difficulty: 4,
    });
    expect(drafts[0].description).toContain("Sertakan diagram ERD");
    expect(drafts[1]).toMatchObject({ title: "Kuis bab 4-5", dueDate: "2026-12-14", difficulty: 2 });
    expect(drafts[2]).toMatchObject({ dueDate: "2026-12-20", estimatedHours: null });
    expect(drafts[2].title).toBe("Esai 1.500 kata tentang indeks");
    expect(drafts.every((draft) => draft.notes[0].startsWith("Dibaca tanpa AI"))).toBe(true);
  });

  it("reads a plain pasted list line by line", () => {
    const drafts = draftTasksLocally(
      "Laporan praktikum basis data kumpul Jumat\nKuis kalkulus Senin depan\nEsai PKN tanggal 20",
      { today, language: "id" },
    );
    expect(drafts.map((draft) => [draft.title, draft.dueDate])).toEqual([
      ["Laporan praktikum basis data", "2026-12-18"],
      ["Kuis kalkulus", "2026-12-14"],
      ["Esai PKN", "2026-12-20"],
    ]);
  });

  it("keeps a single sentence as one task and never invents a date", () => {
    const drafts = draftTasksLocally("Rangkum materi jaringan komputer", { today, language: "en" });
    expect(drafts).toHaveLength(1);
    expect(drafts[0]).toMatchObject({ dueDate: null, difficulty: 2 });
    expect(drafts[0].difficultyReason).toContain("rangkum");
  });

  it("drops past dates through the shared validation", () => {
    const drafts = draftTasksLocally("1. Laporan kumpul 2026-12-01\n2. Kuis 2026-12-15", { today, language: "id" });
    expect(drafts.map((draft) => draft.dueDate)).toEqual([null, "2026-12-15"]);
  });
});
