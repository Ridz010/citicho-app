import type { Localized } from "./localized";

export interface ProblemContent {
  statement: string;
  pileUpLabel: string;
  pileUp: { task: string; due: string }[];
}

export const problemContent: Localized<ProblemContent> = {
  id: {
    statement:
      "Tenggat jarang datang sendirian. Laporan, kuis, dan tugas kelompok jatuh di minggu yang sama, lalu semuanya dikerjakan semalam sebelum dikumpulkan.",
    pileUpLabel: "Contoh tenggat di minggu yang sama",
    pileUp: [
      { task: "Laporan Basis Data", due: "Jum" },
      { task: "Kuis Statistika", due: "Kam" },
      { task: "Proyek kelompok", due: "Jum" },
    ],
  },
  en: {
    statement:
      "Deadlines rarely come alone. A report, a quiz and a group project land in the same week, and all of it gets done the night before.",
    pileUpLabel: "Example deadlines in the same week",
    pileUp: [
      { task: "Database report", due: "Fri" },
      { task: "Statistics quiz", due: "Thu" },
      { task: "Group project", due: "Fri" },
    ],
  },
};
