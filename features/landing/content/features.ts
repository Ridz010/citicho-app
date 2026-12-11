import type { Localized } from "./localized";

export type FeatureId = "plan" | "file" | "focus";

export interface FeatureEntry {
  id: FeatureId;
  name: string;
  description: string;
}

export interface FeaturesContent {
  label: string;
  headingLead: string;
  headingEmphasis: string;
  intro: string;
  sampleLabel: string;
  entries: FeatureEntry[];
  plan: { day: string; task: string; hours: string; cells: number }[];
  planLeftover: string;
  file: {
    fileName: string;
    difficulty: string;
    estimate: string;
    steps: { title: string; time: string; done: boolean }[];
  };
  focus: {
    clock: string;
    clockLabel: string;
    breakNote: string;
    weekLabel: string;
    days: { day: string; hours: number }[];
    hoursUnit: string;
  };
}

/*
 * Every entry below is a page that exists in the app today: the Today plan and
 * task board, the file reader and roadmap in the deadline form, and the focus
 * timer with the weekly statistics page. Preview numbers are sample data and
 * are labelled as such on the card.
 */
export const featuresContent: Localized<FeaturesContent> = {
  id: {
    label: "Fitur",
    headingLead: "Yang bisa kamu pakai",
    headingEmphasis: "hari ini.",
    intro:
      "Selain tiga di bawah, ada papan tugas untuk melihat semua tenggat per status dan ruang konsultasi untuk bertanya ke asisten soal jadwalmu.",
    sampleLabel: "Contoh data",
    entries: [
      {
        id: "plan",
        name: "Jadwal Cicil",
        description:
          "Setiap tenggat dibagi ke hari-hari sebelum dikumpulkan, sesuai jam luangmu dan tingkat kesulitannya. Bagian yang belum muat ditampilkan terpisah, tidak disembunyikan.",
      },
      {
        id: "file",
        name: "Tugas dari berkas",
        description:
          "Unggah soal dalam PDF, DOCX, atau foto. Asisten membaca isinya, mengusulkan tingkat kesulitan dan jamnya, lalu menyusun roadmap langkah demi langkah. Kamu periksa dulu sebelum disimpan, dan berkasnya tidak disimpan.",
      },
      {
        id: "focus",
        name: "Sesi fokus dan statistik",
        description:
          "Mulai sesi 30 menit dengan jeda 5 menit, lalu nilai seberapa berat rasanya. Dari nilai itu perkiraan berikutnya disesuaikan, dan halaman Statistik menunjukkan jam kerjamu per hari.",
      },
    ],
    plan: [
      { day: "Sen", task: "Basis Data", hours: "2 j", cells: 4 },
      { day: "Sel", task: "Statistika", hours: "1,5 j", cells: 3 },
      { day: "Rab", task: "Basis Data", hours: "2 j", cells: 4 },
    ],
    planLeftover: "Belum dapat tempat: 1 jam",
    file: {
      fileName: "soal-praktikum-5.pdf",
      difficulty: "Kesulitan 4 dari 5",
      estimate: "6 jam",
      steps: [
        { title: "Baca soal dan rubrik", time: "30 mnt", done: true },
        { title: "Rancang tabel", time: "1 j", done: true },
        { title: "Tulis dan uji query", time: "3 j", done: false },
        { title: "Rapikan laporan", time: "1,5 j", done: false },
      ],
    },
    focus: {
      clock: "30:00",
      clockLabel: "Sesi fokus",
      breakNote: "Lalu jeda 5 menit",
      weekLabel: "Jam kerja minggu ini",
      hoursUnit: "jam",
      days: [
        { day: "Sen", hours: 2 },
        { day: "Sel", hours: 1.5 },
        { day: "Rab", hours: 2.5 },
        { day: "Kam", hours: 1 },
        { day: "Jum", hours: 0.5 },
        { day: "Sab", hours: 0 },
        { day: "Min", hours: 1 },
      ],
    },
  },
  en: {
    label: "Features",
    headingLead: "What you can use",
    headingEmphasis: "today.",
    intro:
      "Besides the three below, there is a task board that shows every deadline by status, and a consultation page where you can ask the assistant about your plan.",
    sampleLabel: "Sample data",
    entries: [
      {
        id: "plan",
        name: "Installment plan",
        description:
          "Each deadline is spread over the days before it is due, based on your free time and how hard it is. Anything that does not fit is shown on its own, not hidden.",
      },
      {
        id: "file",
        name: "Tasks from a file",
        description:
          "Upload the assignment as a PDF, DOCX or photo. The assistant reads it, suggests a difficulty and hours, and drafts a step-by-step roadmap. You check it before saving, and the file is not kept.",
      },
      {
        id: "focus",
        name: "Focus sessions and stats",
        description:
          "Start a 30-minute session with a 5-minute break, then rate how heavy it felt. Your ratings tune the next estimates, and the Stats page shows your work hours per day.",
      },
    ],
    plan: [
      { day: "Mon", task: "Databases", hours: "2 h", cells: 4 },
      { day: "Tue", task: "Statistics", hours: "1.5 h", cells: 3 },
      { day: "Wed", task: "Databases", hours: "2 h", cells: 4 },
    ],
    planLeftover: "Still needs a slot: 1 hour",
    file: {
      fileName: "lab-assignment-5.pdf",
      difficulty: "Difficulty 4 of 5",
      estimate: "6 hours",
      steps: [
        { title: "Read the brief and rubric", time: "30 min", done: true },
        { title: "Design the tables", time: "1 h", done: true },
        { title: "Write and test the queries", time: "3 h", done: false },
        { title: "Tidy up the report", time: "1.5 h", done: false },
      ],
    },
    focus: {
      clock: "30:00",
      clockLabel: "Focus session",
      breakNote: "Then a 5-minute break",
      weekLabel: "Work hours this week",
      hoursUnit: "hours",
      days: [
        { day: "Mon", hours: 2 },
        { day: "Tue", hours: 1.5 },
        { day: "Wed", hours: 2.5 },
        { day: "Thu", hours: 1 },
        { day: "Fri", hours: 0.5 },
        { day: "Sat", hours: 0 },
        { day: "Sun", hours: 1 },
      ],
    },
  },
};
