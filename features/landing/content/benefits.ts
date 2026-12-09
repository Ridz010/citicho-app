import type { Localized } from "./localized";

export interface BenefitSession {
  day: string;
  activity: string;
  hours: string;
  cells: number;
}

export interface BenefitNote {
  id: "capacity" | "adjust";
  title: string;
  description: string;
}

export interface BenefitsContent {
  label: string;
  headingLead: string;
  headingEmphasis: string;
  caption: string;
  schedule: {
    title: string;
    week: string;
    lead: string;
    sessions: BenefitSession[];
  };
  notes: BenefitNote[];
}

export const benefitsContent: Localized<BenefitsContent> = {
  id: {
    label: "Manfaat",
    headingLead: "Satu laporan,",
    headingEmphasis: "tiga sesi.",
    caption:
      "Misalnya, laporanmu butuh enam jam. Begini caranya membagi waktu sebelum dikumpulkan Jumat.",
    schedule: {
      title: "Senin, mulai dari kerangka",
      week: "Minggu ini",
      lead: "Sisihkan dua jam untuk kerangka laporan. Selasa untuk menulis, Rabu untuk membaca ulang.",
      sessions: [
        { day: "Sen", activity: "Kerangka", hours: "2 jam", cells: 4 },
        { day: "Sel", activity: "Menulis", hours: "2 jam", cells: 4 },
        { day: "Rab", activity: "Baca ulang", hours: "2 jam", cells: 4 },
      ],
    },
    notes: [
      {
        id: "capacity",
        title: "Cuma punya empat jam?",
        description:
          "Masih ada dua jam yang perlu tempat. Kamu bisa melihat selisihnya sebelum menerima tugas lain.",
      },
      {
        id: "adjust",
        title: "Rabu mendadak penuh?",
        description:
          "Cari waktu di hari Kamis untuk membaca ulang. Sesi yang sudah kamu kerjakan tetap tercatat di rencanamu.",
      },
    ],
  },
  en: {
    label: "Benefits",
    headingLead: "One report,",
    headingEmphasis: "three sessions.",
    caption:
      "Say your report takes six hours. Here’s how you could spread that work across the days before Friday.",
    schedule: {
      title: "Monday: start with the outline",
      week: "This week",
      lead: "Use two hours for the outline. Tuesday is for writing, Wednesday for checking the draft.",
      sessions: [
        { day: "Mon", activity: "Outline", hours: "2 hours", cells: 4 },
        { day: "Tue", activity: "Writing", hours: "2 hours", cells: 4 },
        { day: "Wed", activity: "Read-through", hours: "2 hours", cells: 4 },
      ],
    },
    notes: [
      {
        id: "capacity",
        title: "Only four hours free?",
        description:
          "Two hours still need a place. See the gap before you take on another task.",
      },
      {
        id: "adjust",
        title: "Wednesday filled up?",
        description:
          "Look for time on Thursday to check the draft. Keep the earlier sessions in place.",
      },
    ],
  },
};
