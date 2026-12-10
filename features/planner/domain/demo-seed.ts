import type { Language } from "@/lib/preferences";
import { addDays, startOfWeek, type IsoDate, type IsoWeekday } from "./dates";
import type { Difficulty, TaskStatus } from "./tasks";

/**
 * Starting data for the demo account, dated relative to today so the demo
 * never opens on a page full of overdue work. Labelled "Data simulasi" in
 * the app. One task of each board column, so every view has something to show.
 */
export interface DemoSeed {
  displayName: string;
  weeklyCapacityMinutes: number;
  workDays: IsoWeekday[];
  deadlines: {
    title: string;
    description: string;
    dueDate: IsoDate;
    estimatedMinutes: number;
    completedMinutes: number;
    difficulty: Difficulty;
    status: TaskStatus;
  }[];
  weeklyOverrides: { weekStart: IsoDate; capacityMinutes: number }[];
}

const copy: Record<Language, { title: string; description: string }[]> = {
  id: [
    { title: "Kuis Statistika", description: "Bab 4 sampai 6: distribusi normal dan uji hipotesis." },
    { title: "Laporan Basis Data", description: "Normalisasi tabel dan query join untuk studi kasus perpustakaan." },
    { title: "Presentasi Jaringan Komputer", description: "Slide 10 halaman tentang subnetting, presentasi berkelompok." },
    { title: "Esai Kewarganegaraan", description: "1.500 kata tentang partisipasi pemilih muda." },
    { title: "Proyek UI Kelompok", description: "Prototipe aplikasi peminjaman ruang, bagian saya halaman jadwal." },
    { title: "Ringkasan Kalkulus", description: "Catatan turunan parsial untuk persiapan UAS." },
  ],
  en: [
    { title: "Statistics quiz", description: "Chapters 4 to 6: the normal distribution and hypothesis tests." },
    { title: "Database report", description: "Table normalisation and join queries for a library case study." },
    { title: "Computer networks talk", description: "Ten slides on subnetting, presented as a group." },
    { title: "Civics essay", description: "1,500 words on young voter turnout." },
    { title: "Group UI project", description: "Room booking app prototype; my part is the schedule screen." },
    { title: "Calculus summary", description: "Notes on partial derivatives for the final exam." },
  ],
};

const plan: {
  daysAhead: number;
  estimatedMinutes: number;
  completedMinutes: number;
  difficulty: Difficulty;
  status: TaskStatus;
}[] = [
  { daysAhead: 2, estimatedMinutes: 120, completedMinutes: 0, difficulty: 3, status: "todo" },
  { daysAhead: 4, estimatedMinutes: 360, completedMinutes: 60, difficulty: 4, status: "doing" },
  { daysAhead: 6, estimatedMinutes: 180, completedMinutes: 0, difficulty: 2, status: "todo" },
  { daysAhead: 10, estimatedMinutes: 240, completedMinutes: 0, difficulty: 2, status: "todo" },
  { daysAhead: 17, estimatedMinutes: 600, completedMinutes: 120, difficulty: 5, status: "doing" },
  { daysAhead: 8, estimatedMinutes: 120, completedMinutes: 120, difficulty: 3, status: "done" },
];

export function buildDemoSeed(today: IsoDate, language: Language): DemoSeed {
  return {
    displayName: language === "en" ? "Demo account" : "Akun Demo",
    weeklyCapacityMinutes: 960,
    workDays: [1, 2, 3, 4, 5, 6],
    deadlines: plan.map((item, index) => ({
      ...copy[language][index],
      dueDate: addDays(today, item.daysAhead),
      estimatedMinutes: item.estimatedMinutes,
      completedMinutes: item.completedMinutes,
      difficulty: item.difficulty,
      status: item.status,
    })),
    // Next week is an exam week with half the usual free time.
    weeklyOverrides: [
      { weekStart: addDays(startOfWeek(today), 7), capacityMinutes: 480 },
    ],
  };
}
