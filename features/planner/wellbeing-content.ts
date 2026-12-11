import type { Language } from "@/lib/preferences";

/**
 * Wellbeing notes. Each warning names its cause and one thing to do about
 * it; the tone is a friend's note, not an alarm.
 */
export interface WellbeingContent {
  title: string;
  heavyToday: { title: (score: number) => string; body: string; action: string };
  overloadedWeek: { title: (week: string, score: number) => string; body: string; action: string };
  unplanned: { title: (hours: string) => string; body: string; action: string };
  heavyStreak: { title: (days: number) => string; body: string };
  feelingHeavier: { title: string; body: (from: string, to: string) => string; action: string };
  noRestDay: { title: string; body: string; action: string };
  breaks: {
    title: string;
    body: (sessions: number, focus: number, pause: number, longBreaks: number) => string;
    hint: string;
  };
  allClear: { title: string; body: string };
}

export const wellbeingContent: Record<Language, WellbeingContent> = {
  id: {
    title: "Catatan untukmu",
    heavyToday: {
      title: (score) => `Hari ini terlalu berat (skor ${score})`,
      body: "Kerjakan yang prioritas tinggi dulu. Kalau masih terasa penuh, tambah jam senggang minggu ini atau mundurkan salah satu tenggat.",
      action: "Atur jam senggang",
    },
    overloadedWeek: {
      title: (week, score) => `Minggu ${week} melewati batas (skor ${score})`,
      body: "Bebannya lebih besar dari jam senggangmu. Mulai tugas tersulit lebih awal atau geser tenggat yang masih bisa ditawar.",
      action: "Lihat jadwal",
    },
    unplanned: {
      title: (hours) => `${hours} kerja belum masuk jadwal`,
      body: "Jam senggang sebelum tenggatnya sudah penuh. Tambah jam atau mundurkan tenggat supaya semuanya terjadwal.",
      action: "Buka tugas",
    },
    heavyStreak: {
      title: (days) => `${days} hari berturut-turut padat`,
      body: "Hari padat yang beruntun bikin cepat lelah. Sisipkan satu malam tanpa tugas di minggu ini.",
    },
    feelingHeavier: {
      title: "Sesi fokusmu terasa makin berat",
      body: (from, to) =>
        `Rata-rata rating 7 hari terakhir ${to}, sebelumnya ${from}. Coba sesi fokus yang lebih pendek dengan jeda lebih panjang.`,
      action: "Ubah sesi fokus",
    },
    noRestDay: {
      title: "Tidak ada hari istirahat",
      body: "Semua hari dalam seminggu dipakai untuk kerja. Pilih paling tidak satu hari tanpa tugas.",
      action: "Pilih hari kerja",
    },
    breaks: {
      title: "Jeda hari ini",
      body: (sessions, focus, pause, longBreaks) =>
        sessions <= 1
          ? `Satu sesi fokus ${focus} menit, tanpa jeda.`
          : `${sessions} sesi fokus ${focus} menit dengan jeda ${pause} menit di antaranya${longBreaks ? `, termasuk ${longBreaks} jeda panjang ${pause * 3} menit` : ""}.`,
      hint: "Tekan Mulai fokus pada tugas di atas, jedanya berjalan sendiri.",
    },
    allClear: {
      title: "Bebanmu aman",
      body: "Tidak ada hari yang melewati jam senggang. Pertahankan ritme ini.",
    },
  },
  en: {
    title: "Notes for you",
    heavyToday: {
      title: (score) => `Today is too heavy (score ${score})`,
      body: "Do the high-priority work first. If it still feels full, add free hours this week or move one due date.",
      action: "Set free hours",
    },
    overloadedWeek: {
      title: (week, score) => `Week of ${week} is over the limit (score ${score})`,
      body: "The load is bigger than your free hours. Start the hardest task earlier or move a due date that can still change.",
      action: "See the plan",
    },
    unplanned: {
      title: (hours) => `${hours} of work is not in the plan`,
      body: "The free hours before its due date are full. Add hours or move the due date so everything fits.",
      action: "Open tasks",
    },
    heavyStreak: {
      title: (days) => `${days} busy days in a row`,
      body: "Back-to-back busy days wear you out fast. Keep one evening this week free of tasks.",
    },
    feelingHeavier: {
      title: "Your focus sessions feel heavier",
      body: (from, to) =>
        `Average rating over the last 7 days is ${to}, before that ${from}. Try shorter focus sessions with longer breaks.`,
      action: "Change focus sessions",
    },
    noRestDay: {
      title: "No rest day",
      body: "Every day of the week is a work day. Pick at least one day without tasks.",
      action: "Choose work days",
    },
    breaks: {
      title: "Today's breaks",
      body: (sessions, focus, pause, longBreaks) =>
        sessions <= 1
          ? `One ${focus}-minute focus session, no break needed.`
          : `${sessions} focus sessions of ${focus} minutes with ${pause}-minute breaks between them${longBreaks ? `, including ${longBreaks} long break of ${pause * 3} minutes` : ""}.`,
      hint: "Press Start focus on a task above; the breaks run on their own.",
    },
    allClear: {
      title: "Your load is safe",
      body: "No day goes past your free hours. Keep this pace.",
    },
  },
};
