import type { WorkloadStatus } from "@/lib/workload";
import type { Localized } from "./localized";

export interface DemoContent {
  title: string;
  explain: string;
  sampleLabel: string;
  capacityLabel: string;
  weekLabel: string;
  hoursUnit: string;
  close: string;
  status: Record<WorkloadStatus, string>;
}

export const demoWeeks = [
  { range: "1–7", hours: 4 },
  { range: "8–14", hours: 7 },
  { range: "15–21", hours: 9 },
  { range: "22–28", hours: 5 },
] as const;

export const demoCapacity = { min: 2, max: 16, initial: 8 } as const;

export const demoContent: Localized<DemoContent> = {
  id: {
    title: "Peta beban pribadi",
    explain:
      "Ubah waktu yang tersedia untuk melihat pengaruhnya pada beban empat minggu.",
    sampleLabel: "Data simulasi",
    capacityLabel: "Kapasitas per minggu",
    weekLabel: "Tanggal",
    hoursUnit: "jam",
    close: "Tutup",
    status: { comfortable: "Lega", busy: "Padat", overload: "Overload" },
  },
  en: {
    title: "Personal workload",
    explain:
      "Adjust the time available to see how it affects four weeks of work.",
    sampleLabel: "Simulated data",
    capacityLabel: "Weekly capacity",
    weekLabel: "Dates",
    hoursUnit: "hours",
    close: "Close",
    status: { comfortable: "Comfortable", busy: "Busy", overload: "Overload" },
  },
};
