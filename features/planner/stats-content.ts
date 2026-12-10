import type { Language } from "@/lib/preferences";

export interface StatsContent {
  title: string;
  emphasis: string;
  intro: string;
  weekPicker: string;
  thisWeek: string;
  lastWeek: string;
  weekOf: (date: string) => string;
  chartTitle: (week: string) => string;
  chartCaption: string;
  tableCaption: string;
  day: string;
  worked: string;
  figures: {
    worked: string;
    workedDelta: (sign: "more" | "less" | "same", hours: string) => string;
    sessions: string;
    sessionsDetail: (focus: number) => string;
    finished: string;
    finishedDetail: (onTime: number) => string;
    effort: string;
    effortDetail: string;
    noEffort: string;
  };
  saved: (hours: string) => string;
  empty: { title: string; body: string };
  habits: {
    title: string;
    intro: string;
    busiest: (days: string) => string;
    noBusiest: string;
    level: string;
    felt: string;
    weight: string;
    notEnough: string;
    none: string;
  };
}

export const statsContent: Record<Language, StatsContent> = {
  id: {
    title: "Statistik",
    emphasis: "mingguan",
    intro: "Berapa jam yang benar-benar kamu kerjakan, tugas yang selesai, dan seberapa berat rasanya. Angkanya dari cicilan dan sesi fokus yang kamu catat.",
    weekPicker: "Pilih minggu",
    thisWeek: "Minggu ini",
    lastWeek: "Minggu lalu",
    weekOf: (date) => `Mulai ${date}`,
    chartTitle: (week) => `Jam kerja per hari, minggu mulai ${week}`,
    chartCaption: "Batang kuning adalah hari ini.",
    tableCaption: "Jam kerja per hari",
    day: "Hari",
    worked: "Jam kerja",
    figures: {
      worked: "Jam dikerjakan",
      workedDelta: (sign, hours) =>
        sign === "same" ? "sama dengan minggu sebelumnya" : `${hours} ${sign === "more" ? "lebih banyak" : "lebih sedikit"} dari minggu sebelumnya`,
      sessions: "Cicilan tercatat",
      sessionsDetail: (focus) => `${focus} lewat sesi fokus`,
      finished: "Tugas selesai",
      finishedDetail: (onTime) => `${onTime} sebelum tenggat`,
      effort: "Rasa berat rata-rata",
      effortDetail: "dari 5, rating sesi fokus",
      noEffort: "belum ada rating",
    },
    saved: (hours) => `Tugas yang selesai minggu ini lebih cepat ${hours} dari perkiraan.`,
    empty: {
      title: "Belum ada kerja tercatat minggu ini",
      body: "Tekan Selesai dicicil atau Mulai fokus di halaman Hari ini, nanti angkanya muncul di sini.",
    },
    habits: {
      title: "Yang dipelajari dari kebiasaanmu",
      intro: "Setelah paling tidak 3 rating untuk satu tingkat kesulitan, bobotnya di skor beban ikut menyesuaikan rasa beratmu.",
      busiest: (days) => `Hari kamu paling banyak bekerja: ${days}.`,
      noBusiest: "Belum cukup riwayat untuk melihat hari tersibukmu.",
      level: "Kesulitan",
      felt: "Rasa berat",
      weight: "Bobot dipakai",
      notEnough: "kurang dari 3 rating",
      none: "Belum ada sesi fokus yang dinilai. Nilai sesi di akhir Mulai fokus supaya jadwal belajar dari kebiasaanmu.",
    },
  },
  en: {
    title: "Weekly",
    emphasis: "statistics",
    intro: "How many hours you actually worked, the tasks you finished, and how heavy it felt. The numbers come from the installments and focus sessions you record.",
    weekPicker: "Choose a week",
    thisWeek: "This week",
    lastWeek: "Last week",
    weekOf: (date) => `From ${date}`,
    chartTitle: (week) => `Hours worked per day, week from ${week}`,
    chartCaption: "The yellow bar is today.",
    tableCaption: "Hours worked per day",
    day: "Day",
    worked: "Hours worked",
    figures: {
      worked: "Hours worked",
      workedDelta: (sign, hours) =>
        sign === "same" ? "same as the week before" : `${hours} ${sign === "more" ? "more" : "less"} than the week before`,
      sessions: "Installments recorded",
      sessionsDetail: (focus) => `${focus} through focus sessions`,
      finished: "Tasks finished",
      finishedDetail: (onTime) => `${onTime} before the due date`,
      effort: "Average heaviness",
      effortDetail: "out of 5, focus-session ratings",
      noEffort: "no ratings yet",
    },
    saved: (hours) => `Tasks finished this week took ${hours} less than estimated.`,
    empty: {
      title: "No work recorded this week",
      body: "Press Done for today or Start focus on the Today page and the numbers will show up here.",
    },
    habits: {
      title: "What your habits taught the planner",
      intro: "After at least 3 ratings for one difficulty, its weight in the workload score follows how heavy it feels to you.",
      busiest: (days) => `Days you work the most: ${days}.`,
      noBusiest: "Not enough history yet to see your busiest days.",
      level: "Difficulty",
      felt: "Felt",
      weight: "Weight used",
      notEnough: "fewer than 3 ratings",
      none: "No focus session rated yet. Rate a session at the end of Start focus so the plan learns from your habits.",
    },
  },
};
