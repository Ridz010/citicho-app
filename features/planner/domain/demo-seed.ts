import type { Language } from "@/lib/preferences";
import { addDays, startOfWeek, type IsoDate, type IsoWeekday } from "./dates";

/**
 * Starting data for the demo account, dated relative to today so the demo
 * never opens on a page full of overdue work. Labelled "Data simulasi" in
 * the app.
 */
export interface DemoSeed {
  displayName: string;
  weeklyCapacityMinutes: number;
  workDays: IsoWeekday[];
  deadlines: {
    title: string;
    dueDate: IsoDate;
    estimatedMinutes: number;
    completedMinutes: number;
  }[];
  weeklyOverrides: { weekStart: IsoDate; capacityMinutes: number }[];
}

const titles: Record<Language, string[]> = {
  id: [
    "Kuis Statistika",
    "Laporan Basis Data",
    "Presentasi Jaringan Komputer",
    "Esai Kewarganegaraan",
    "Proyek UI Kelompok",
  ],
  en: [
    "Statistics quiz",
    "Database report",
    "Computer networks talk",
    "Civics essay",
    "Group UI project",
  ],
};

const plan = [
  { daysAhead: 2, estimatedMinutes: 120, completedMinutes: 0 },
  { daysAhead: 4, estimatedMinutes: 360, completedMinutes: 60 },
  { daysAhead: 6, estimatedMinutes: 180, completedMinutes: 0 },
  { daysAhead: 10, estimatedMinutes: 240, completedMinutes: 0 },
  { daysAhead: 17, estimatedMinutes: 600, completedMinutes: 120 },
];

export function buildDemoSeed(today: IsoDate, language: Language): DemoSeed {
  return {
    displayName: language === "en" ? "Demo account" : "Akun Demo",
    weeklyCapacityMinutes: 960,
    workDays: [1, 2, 3, 4, 5, 6],
    deadlines: plan.map((item, index) => ({
      title: titles[language][index],
      dueDate: addDays(today, item.daysAhead),
      estimatedMinutes: item.estimatedMinutes,
      completedMinutes: item.completedMinutes,
    })),
    // Next week is an exam week with half the usual free time.
    weeklyOverrides: [
      { weekStart: addDays(startOfWeek(today), 7), capacityMinutes: 480 },
    ],
  };
}
