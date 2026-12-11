import type { Language } from "@/lib/preferences";

/** Words for focus sessions and their settings. */
export interface FocusContent {
  start: string;
  startLabel: (title: string) => string;
  title: string;
  intro: (focus: number, pause: number) => string;
  focusBlock: string;
  breakBlock: string;
  longBreakBlock: string;
  blockOf: (index: number, total: number) => string;
  begin: string;
  pause: string;
  resume: string;
  skip: string;
  finishEarly: string;
  breakNow: string;
  backToWork: string;
  allDone: string;
  rateTitle: string;
  rateIntro: string;
  ratings: Record<1 | 2 | 3 | 4 | 5, string>;
  workedLabel: string;
  workedHint: string;
  save: string;
  saving: string;
  saved: (title: string) => string;
  discard: string;
  trackLabel: string;
  nextStep: string;
  settings: {
    title: string;
    intro: string;
    focusLabel: string;
    breakLabel: string;
    minutes: (value: number) => string;
    save: string;
    saved: string;
  };
}

export const focusContent: Record<Language, FocusContent> = {
  id: {
    start: "Mulai fokus",
    startLabel: (title) => `Mulai sesi fokus untuk ${title}`,
    title: "Sesi fokus",
    intro: (focus, pause) =>
      `Kerja ${focus} menit, lalu jeda ${pause} menit. Tiap empat sesi ada jeda panjang. Di akhir, nilai seberapa berat sesinya supaya jadwalmu belajar dari kebiasaanmu.`,
    focusBlock: "Fokus",
    breakBlock: "Jeda",
    longBreakBlock: "Jeda panjang",
    blockOf: (index, total) => `Bagian ${index} dari ${total}`,
    begin: "Mulai",
    pause: "Jeda dulu",
    resume: "Lanjutkan",
    skip: "Lewati bagian ini",
    finishEarly: "Selesai sekarang",
    breakNow: "Waktunya jeda. Berdiri, minum, jauhkan mata dari layar.",
    backToWork: "Jeda selesai. Tekan Mulai kalau sudah siap.",
    allDone: "Semua bagian selesai.",
    rateTitle: "Seberapa berat sesi tadi?",
    rateIntro: "Rating ini dipakai untuk menimbang tugas dengan kesulitan yang sama di skor beban berikutnya.",
    ratings: { 1: "Ringan sekali", 2: "Ringan", 3: "Pas", 4: "Berat", 5: "Berat sekali" },
    workedLabel: "Waktu kerja yang dicatat",
    workedHint: "Dibulatkan ke 30 menit. Ubah kalau tadi sempat terpotong.",
    save: "Simpan sesi",
    saving: "Menyimpan…",
    saved: (title) => `Sesi untuk ${title} tercatat.`,
    discard: "Tutup tanpa mencatat",
    trackLabel: "Urutan bagian sesi",
    nextStep: "Kerjakan:",
    settings: {
      title: "Sesi fokus",
      intro: "Panjang satu sesi kerja dan jeda sesudahnya. Dipakai saat kamu menekan Mulai fokus di halaman Hari ini.",
      focusLabel: "Lama fokus",
      breakLabel: "Lama jeda",
      minutes: (value) => `${value} menit`,
      save: "Simpan sesi fokus",
      saved: "Pengaturan sesi fokus tersimpan.",
    },
  },
  en: {
    start: "Start focus",
    startLabel: (title) => `Start a focus session for ${title}`,
    title: "Focus session",
    intro: (focus, pause) =>
      `Work ${focus} minutes, then rest ${pause} minutes. Every fourth break is a long one. At the end, rate how heavy it felt so your plan learns from your habits.`,
    focusBlock: "Focus",
    breakBlock: "Break",
    longBreakBlock: "Long break",
    blockOf: (index, total) => `Part ${index} of ${total}`,
    begin: "Start",
    pause: "Pause",
    resume: "Resume",
    skip: "Skip this part",
    finishEarly: "Finish now",
    breakNow: "Break time. Stand up, drink some water, look away from the screen.",
    backToWork: "Break is over. Press Start when you are ready.",
    allDone: "All parts done.",
    rateTitle: "How heavy did that feel?",
    rateIntro: "This rating weighs tasks of the same difficulty in your next workload score.",
    ratings: { 1: "Very light", 2: "Light", 3: "About right", 4: "Heavy", 5: "Very heavy" },
    workedLabel: "Work time to record",
    workedHint: "Rounded to 30 minutes. Change it if you were interrupted.",
    save: "Save session",
    saving: "Saving…",
    saved: (title) => `Session for ${title} recorded.`,
    discard: "Close without recording",
    trackLabel: "Order of the session parts",
    nextStep: "Work on:",
    settings: {
      title: "Focus sessions",
      intro: "How long one work session lasts and the break after it. Used when you press Start focus on the Today page.",
      focusLabel: "Focus length",
      breakLabel: "Break length",
      minutes: (value) => `${value} minutes`,
      save: "Save focus sessions",
      saved: "Focus session settings saved.",
    },
  },
};
