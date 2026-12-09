import type { Localized } from "./localized";

export interface ProblemContent {
  label: string;
  statement: string;
  pileUp: { task: string; due: string }[];
}

export const problemContent: Localized<ProblemContent> = {
  id: {
    label: "Masalahnya",
    statement:
      "Tenggat jarang datang sendirian. Laporan, kuis, dan tugas kelompok jatuh di minggu yang sama, lalu semuanya dikerjakan semalam sebelum dikumpulkan.",
    pileUp: [
      { task: "Laporan Basis Data", due: "Jum" },
      { task: "Kuis Statistika", due: "Kam" },
      { task: "Proyek kelompok", due: "Jum" },
    ],
  },
  en: {
    label: "The problem",
    statement:
      "Deadlines rarely come alone. A report, a quiz and a group project land in the same week, and all of it gets done the night before.",
    pileUp: [
      { task: "Database report", due: "Fri" },
      { task: "Statistics quiz", due: "Thu" },
      { task: "Group project", due: "Fri" },
    ],
  },
};
