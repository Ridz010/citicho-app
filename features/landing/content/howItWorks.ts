import type { Localized } from "./localized";

export interface WorkStep {
  title: string;
  description: string;
  example: string;
}

export interface HowItWorksContent {
  label: string;
  headingLead: string;
  headingEmphasis: string;
  steps: WorkStep[];
  guideLead: string;
  guideLink: string;
}

export const howItWorksContent: Localized<HowItWorksContent> = {
  id: {
    label: "Cara Kerja",
    headingLead: "Dari satu tenggat",
    headingEmphasis: "ke jadwal cicil.",
    guideLead: "Mau lihat setiap tombol dan angka di dashboard dijelaskan satu per satu?",
    guideLink: "Buka panduan langkah demi langkah",
    steps: [
      {
        title: "Catat tenggatnya",
        description:
          "Tulis judul, tanggal kumpul, dan perkiraan jamnya. Atau unggah berkas soalnya, lalu periksa isian yang disiapkan asisten.",
        example: "Laporan Basis Data · Jumat · 6 jam",
      },
      {
        title: "Isi jam luangmu",
        description:
          "Masukkan waktu yang tersedia minggu ini. Tenggat yang sudah dicatat tetap tersimpan selagi kamu mengisinya.",
        example: "3 jam per hari",
      },
      {
        title: "Buka Jadwal Cicil",
        description:
          "Lihat kapan tugas itu dikerjakan, berapa lama per hari, dan bagian yang belum mendapat tempat.",
        example: "Sen, Sel, Rab · 2 jam",
      },
      {
        title: "Geser kalau berubah",
        description:
          "Waktu luang berkurang atau perkiraan meleset? Ubah angkanya, jadwal dihitung ulang.",
        example: "Rabu penuh, pindah ke Kamis",
      },
    ],
  },
  en: {
    label: "How it works",
    headingLead: "From one deadline",
    headingEmphasis: "to a plan in parts.",
    guideLead: "Want every button and number in the dashboard explained one by one?",
    guideLink: "Open the step-by-step guide",
    steps: [
      {
        title: "Note the deadline",
        description:
          "Add the task, the day it’s due and the hours you expect. Or upload the assignment file and check what the assistant fills in.",
        example: "Database report · Friday · 6 hours",
      },
      {
        title: "Add your free time",
        description:
          "Enter the time you have this week. Deadlines you already added stay saved while you do.",
        example: "3 hours a day",
      },
      {
        title: "Open your plan",
        description:
          "See when to work on it, for how long each day, and what still needs a slot.",
        example: "Mon, Tue, Wed · 2 hours",
      },
      {
        title: "Shift it when life does",
        description:
          "Less free time or a wrong estimate? Change the number and the plan is worked out again.",
        example: "Wednesday full, move to Thursday",
      },
    ],
  },
};
