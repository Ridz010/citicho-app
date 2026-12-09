import type { WorkloadStatus } from "@/lib/workload";
import type { WeekdayKey } from "../model/installmentPlan";
import type { Localized } from "./localized";

interface PlanSummaryInput {
  deadlineDay: string;
  dayNames: string[];
  hoursPerDay: string;
  freeHoursPerDay: string;
  totalHours: string;
  status: string;
}

export interface HeroContent {
  titleLine: string;
  leadLine: string;
  emphasis: string;
  body: string;
  demoAction: string;
  howItWorksAction: string;
  planner: {
    taskName: string;
    sampleLabel: string;
    hint: string;
    deadlineFlag: string;
    sliderLabel: string;
    freeTimeNote: string;
    blockedLabel: string;
    hoursShort: (hours: string) => string;
    dayShort: Record<WeekdayKey, string>;
    dayLong: Record<WeekdayKey, string>;
    status: Record<WorkloadStatus, string>;
    summarize: (input: PlanSummaryInput) => string;
  };
}

function listDays(dayNames: string[], conjunction: string) {
  if (dayNames.length < 2) return dayNames.join("");
  return `${dayNames.slice(0, -1).join(", ")} ${conjunction} ${dayNames.at(-1)}`;
}

export const heroContent: Localized<HeroContent> = {
  id: {
    titleLine: "Jumat, kumpul.",
    leadLine: "Hari ini,",
    emphasis: "cicil.",
    body: "Ada laporan yang harus dikumpulkan Jumat? Masukkan tenggat dan perkiraan jamnya. Lihat bagian yang muat di sela kegiatanmu hari ini.",
    demoAction: "Coba Ruang Demo",
    howItWorksAction: "Lihat cara kerjanya",
    planner: {
      taskName: "Laporan Basis Data",
      sampleLabel: "Data simulasi",
      hint: "Geser tenggatnya",
      deadlineFlag: "Tenggat",
      sliderLabel: "Hari tenggat laporan",
      freeTimeNote: "Kotak putus-putus: 3 jam luang per hari",
      blockedLabel: "Praktikum",
      hoursShort: (hours) => `${hours} j`,
      dayShort: {
        mon: "Sen",
        tue: "Sel",
        wed: "Rab",
        thu: "Kam",
        fri: "Jum",
        sat: "Sab",
      },
      dayLong: {
        mon: "Senin",
        tue: "Selasa",
        wed: "Rabu",
        thu: "Kamis",
        fri: "Jumat",
        sat: "Sabtu",
      },
      status: { comfortable: "Lega", busy: "Padat", overload: "Overload" },
      summarize: ({
        deadlineDay,
        dayNames,
        hoursPerDay,
        freeHoursPerDay,
        totalHours,
        status,
      }) =>
        dayNames.length === 1
          ? `Tenggat ${deadlineDay}. ${totalHours} jam menumpuk di ${dayNames[0]}, padahal waktu luangmu ${freeHoursPerDay} jam. ${status}.`
          : `Tenggat ${deadlineDay}. ${totalHours} jam dicicil ke ${listDays(dayNames, "dan")}, ${hoursPerDay} jam per hari. ${status}.`,
    },
  },
  en: {
    titleLine: "Due Friday.",
    leadLine: "One page",
    emphasis: "today.",
    body: "Got a report due Friday? Add its deadline and the hours you think it’ll take. See what fits between the things you already have on today.",
    demoAction: "Try the demo room",
    howItWorksAction: "See how it works",
    planner: {
      taskName: "Database report",
      sampleLabel: "Simulated data",
      hint: "Drag the deadline",
      deadlineFlag: "Due",
      sliderLabel: "Report due day",
      freeTimeNote: "Dashed box: 3 free hours a day",
      blockedLabel: "Lab",
      hoursShort: (hours) => `${hours} h`,
      dayShort: {
        mon: "Mon",
        tue: "Tue",
        wed: "Wed",
        thu: "Thu",
        fri: "Fri",
        sat: "Sat",
      },
      dayLong: {
        mon: "Monday",
        tue: "Tuesday",
        wed: "Wednesday",
        thu: "Thursday",
        fri: "Friday",
        sat: "Saturday",
      },
      status: {
        comfortable: "Comfortable",
        busy: "Busy",
        overload: "Overload",
      },
      summarize: ({
        deadlineDay,
        dayNames,
        hoursPerDay,
        freeHoursPerDay,
        totalHours,
        status,
      }) =>
        dayNames.length === 1
          ? `Due ${deadlineDay}. All ${totalHours} hours land on ${dayNames[0]}, with only ${freeHoursPerDay} free. ${status}.`
          : `Due ${deadlineDay}. ${totalHours} hours spread over ${listDays(dayNames, "and")}, ${hoursPerDay} hours a day. ${status}.`,
    },
  },
};
