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
  /** Roadmap steps, pointing at a task by its index in `deadlines`. */
  steps: { deadlineIndex: number; title: string; estimatedMinutes: number; done: boolean }[];
  /** Past focus sessions, so statistics and learned habits have something to show. */
  progress: {
    deadlineIndex: number;
    minutes: number;
    difficulty: Difficulty;
    effortRating: number;
    loggedOn: IsoDate;
  }[];
}

const stepCopy: Record<Language, string[]> = {
  id: [
    "Baca studi kasus dan rubrik penilaian",
    "Rancang ERD dan normalisasi sampai 3NF",
    "Tulis dan uji query join",
    "Rapikan laporan lalu kumpulkan",
  ],
  en: [
    "Read the case study and the marking rubric",
    "Design the ERD and normalise to 3NF",
    "Write and test the join queries",
    "Tidy the report and hand it in",
  ],
};

/** The database report (task 1) has a roadmap; its first step is done. */
const steps = [
  { estimatedMinutes: 60, done: true },
  { estimatedMinutes: 120, done: false },
  { estimatedMinutes: 120, done: false },
  { estimatedMinutes: 60, done: false },
];

/** Sessions matching the hours already worked on tasks 1, 4 and 5. */
const sessions: { deadlineIndex: number; daysAgo: number; minutes: number; effortRating: number }[] = [
  { deadlineIndex: 5, daysAgo: 12, minutes: 60, effortRating: 3 },
  { deadlineIndex: 5, daysAgo: 10, minutes: 30, effortRating: 4 },
  { deadlineIndex: 4, daysAgo: 9, minutes: 30, effortRating: 5 },
  { deadlineIndex: 5, daysAgo: 8, minutes: 30, effortRating: 4 },
  { deadlineIndex: 4, daysAgo: 5, minutes: 30, effortRating: 4 },
  { deadlineIndex: 1, daysAgo: 3, minutes: 60, effortRating: 4 },
  { deadlineIndex: 4, daysAgo: 1, minutes: 60, effortRating: 5 },
];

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

/**
 * The three demo accounts differ in free time and rhythm, so the group
 * workload map shows a real spread: Alya is busy, Raka has little free time
 * this month (overload), Nadia is comfortable. Raka and Nadia worked on most
 * recent days, which keeps the demo group streak alive.
 */
export type DemoVariant = "alya" | "raka" | "nadia";

const variants: Record<
  DemoVariant,
  { name: string; weeklyCapacityMinutes: number; workDays: IsoWeekday[]; sessions: typeof sessions }
> = {
  alya: { name: "Alya", weeklyCapacityMinutes: 960, workDays: [1, 2, 3, 4, 5, 6], sessions },
  raka: {
    name: "Raka",
    weeklyCapacityMinutes: 480,
    workDays: [1, 2, 3, 4, 5, 6],
    sessions: [1, 2, 3, 4, 5, 6, 8, 9].map((daysAgo) => ({ deadlineIndex: 4, daysAgo, minutes: 60, effortRating: 4 })),
  },
  nadia: {
    name: "Nadia",
    weeklyCapacityMinutes: 1500,
    workDays: [1, 2, 3, 4, 5],
    sessions: [1, 2, 3, 4, 5, 7, 8].map((daysAgo) => ({ deadlineIndex: 1, daysAgo, minutes: 30, effortRating: 3 })),
  },
};

export function buildDemoSeed(today: IsoDate, language: Language, variant: DemoVariant = "alya"): DemoSeed {
  const profile = variants[variant];
  return {
    displayName: profile.name,
    weeklyCapacityMinutes: profile.weeklyCapacityMinutes,
    workDays: profile.workDays,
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
    steps: steps.map((step, index) => ({ deadlineIndex: 1, title: stepCopy[language][index], ...step })),
    progress: profile.sessions.map((session) => ({
      deadlineIndex: session.deadlineIndex,
      minutes: session.minutes,
      difficulty: plan[session.deadlineIndex].difficulty,
      effortRating: session.effortRating,
      loggedOn: addDays(today, -session.daysAgo),
    })),
  };
}
