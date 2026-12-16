import type { Language } from "@/lib/preferences";
import type { StreakDayState } from "./domain/streak";
import type { Wrapped, WrappedPeriod, WrappedPersona } from "./domain/wrapped";

/**
 * Words for the habit features: the streak card, the Wrapped recap and the
 * focus page of one task.
 */
export interface ProgressContent {
  streak: {
    title: string;
    days: (count: number) => string;
    unit: (count: number) => string;
    longest: (count: number) => string;
    activeToday: string;
    atRisk: string;
    start: string;
    next: (left: number, milestone: number) => string;
    allReached: string;
    calendarLabel: string;
    states: Record<StreakDayState, string>;
    badgesLabel: string;
    badge: (days: number) => string;
    rule: string;
    openWrapped: string;
  };
  wrapped: {
    nav: string;
    title: string;
    emphasis: string;
    intro: string;
    periods: Record<WrappedPeriod, string>;
    periodLabel: string;
    range: (from: string, to: string) => string;
    previous: string;
    next: string;
    restart: string;
    pause: string;
    play: string;
    slideOf: (index: number, total: number) => string;
    cover: { kicker: string; title: (period: string) => string; body: string };
    hours: {
      kicker: string;
      body: (sessions: number, focus: number) => string;
      up: (percent: number) => string;
      down: (percent: number) => string;
      same: string;
      firstPeriod: string;
    };
    rhythm: {
      kicker: string;
      activeDays: (active: number, total: number) => string;
      bestDay: (day: string, hours: string) => string;
      topWeekday: (weekday: string) => string;
      streak: (days: number) => string;
      none: string;
    };
    task: {
      kicker: string;
      body: (hours: string) => string;
      none: string;
    };
    finished: {
      kicker: string;
      count: (count: number) => string;
      onTime: (onTime: number, total: number) => string;
      none: string;
    };
    effort: {
      kicker: string;
      value: (value: string) => string;
      lighter: string;
      heavier: string;
      steady: string;
      none: string;
    };
    persona: { kicker: string; names: Record<WrappedPersona, { name: string; body: string }> };
    share: {
      title: string;
      intro: string;
      preparing: string;
      failed: string;
      previewAlt: string;
      native: string;
      whatsapp: string;
      telegram: string;
      x: string;
      download: string;
      copy: string;
      instagramHint: string;
      /** The short post that goes with the image or link. */
      message: (input: { period: string; hours: string; active: number; total: number; persona: string }) => string;
      fileName: (period: WrappedPeriod) => string;
      image: { activeDays: string; finished: string; streak: string; footer: string };
    };
    copied: string;
    copyFailed: string;
    summary: (lines: string[]) => string;
    empty: { title: string; body: string; action: string };
  };
  detail: {
    back: string;
    notFound: { title: string; body: string };
    focusTitle: string;
    focusIntro: string;
    durationLabel: string;
    todayPlan: (hours: string) => string;
    noPlanToday: string;
    start: string;
    fullscreen: string;
    exitFullscreen: string;
    finished: string;
    planTitle: string;
    planIntro: string;
    planEmpty: string;
    today: string;
    historyTitle: string;
    historyEmpty: string;
    historyEntry: (hours: string, kind: "focus" | "installment") => string;
    undone: (hours: string) => string;
    notesTitle: string;
    notesEmpty: string;
    remaining: (hours: string) => string;
    open: (title: string) => string;
    openShort: string;
    edit: string;
    deleted: string;
  };
}

const weekdayNamesId = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const weekdayNamesEn = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const weekdayNames: Record<Language, string[]> = { id: weekdayNamesId, en: weekdayNamesEn };

export const progressContent: Record<Language, ProgressContent> = {
  id: {
    streak: {
      title: "Streak mencicil",
      days: (count) => `${count} hari`,
      unit: () => "hari beruntun",
      longest: (count) => `Rekor 8 minggu terakhir: ${count} hari`,
      activeToday: "Hari ini sudah tercatat. Sampai jumpa besok!",
      atRisk: "Cicil minimal 30 menit hari ini supaya streak-mu tetap menyala.",
      start: "Satu cicilan hari ini memulai streak baru.",
      next: (left, milestone) => `${left} hari lagi menuju lencana ${milestone} hari`,
      allReached: "Semua lencana sudah kamu kumpulkan.",
      calendarLabel: "Empat minggu terakhir",
      states: { active: "ada cicilan", rest: "hari libur", missed: "terlewat", pending: "hari ini, belum ada cicilan" },
      badgesLabel: "Lencana streak",
      badge: (days) => `${days} hari`,
      rule: "Hari libur di Pengaturan tidak memutus streak. Hanya hari kerja yang terlewat yang mengulangnya dari nol.",
      openWrapped: "Lihat Wrapped",
    },
    wrapped: {
      nav: "Wrapped",
      title: "Belajarmu,",
      emphasis: "Wrapped.",
      intro: "Rekap singkat ritme belajarmu, dibandingkan dengan periode sebelumnya. Semua angka diambil dari cicilan dan sesi fokus yang kamu catat.",
      periods: { week: "7 hari terakhir", month: "28 hari terakhir" },
      periodLabel: "Periode rekap",
      range: (from, to) => `${from} sampai ${to}`,
      previous: "Kartu sebelumnya",
      next: "Kartu berikutnya",
      restart: "Putar ulang",
      pause: "Jeda",
      play: "Putar",
      slideOf: (index, total) => `Kartu ${index} dari ${total}`,
      cover: {
        kicker: "CitiCho Wrapped",
        title: (period) => `Ini ${period} kamu.`,
        body: "Geser ke kanan, atau tunggu kartu berikutnya muncul sendiri.",
      },
      hours: {
        kicker: "Jam yang kamu cicil",
        body: (sessions, focus) => `dari ${sessions} cicilan, ${focus} di antaranya sesi fokus`,
        up: (percent) => `Naik ${percent}% dari periode sebelumnya. Trennya bagus!`,
        down: (percent) => `Turun ${percent}% dari periode sebelumnya. Wajar, ritme memang naik turun.`,
        same: "Sama persis dengan periode sebelumnya. Stabil!",
        firstPeriod: "Periode sebelumnya masih kosong, jadi ini titik awalmu.",
      },
      rhythm: {
        kicker: "Ritme belajarmu",
        activeDays: (active, total) => `${active} dari ${total} hari ada cicilan`,
        bestDay: (day, hours) => `Hari terbaik: ${day}, ${hours}`,
        topWeekday: (weekday) => `Paling rajin di hari ${weekday}`,
        streak: (days) => `Streak terpanjang: ${days} hari`,
        none: "Belum ada hari dengan cicilan di periode ini.",
      },
      task: {
        kicker: "Tugas yang paling kamu tekuni",
        body: (hours) => `${hours} kamu habiskan di sini.`,
        none: "Belum ada tugas yang dicicil di periode ini.",
      },
      finished: {
        kicker: "Tugas selesai",
        count: (count) => `${count} tugas`,
        onTime: (onTime, total) => `${onTime} dari ${total} selesai sebelum tenggat`,
        none: "Belum ada tugas selesai. Yang sedang dicicil tetap dihitung di kartu sebelumnya.",
      },
      effort: {
        kicker: "Rasa berat sesi fokus",
        value: (value) => `${value} dari 5`,
        lighter: "Terasa lebih ringan dari periode sebelumnya.",
        heavier: "Terasa lebih berat dari periode sebelumnya. Coba sesi yang lebih pendek.",
        steady: "Kurang lebih sama dengan periode sebelumnya.",
        none: "Beri rating di akhir sesi fokus supaya kartu ini terisi.",
      },
      persona: {
        kicker: "Gaya belajarmu",
        names: {
          starter: { name: "Baru Mulai", body: "Belum ada cicilan di periode ini. Satu sesi 30 menit sudah cukup untuk memulai." },
          steady: { name: "Si Konsisten", body: "Kamu muncul hampir setiap hari. Sedikit demi sedikit, tapi tidak pernah absen." },
          sprinter: { name: "Si Pelari Cepat", body: "Sebagian besar kerjamu terkumpul di satu hari. Coba sebar ke beberapa hari supaya tidak terkuras." },
          punctual: { name: "Si Tepat Waktu", body: "Semua tugas yang selesai, selesai sebelum tenggatnya." },
          installer: { name: "Si Pencicil", body: "Kamu mencicil di beberapa hari. Tambah satu hari lagi untuk naik jadi Si Konsisten." },
        },
      },
      share: {
        title: "Bagikan Wrapped-mu",
        intro: "Kartu rekap di bawah dibuat di perangkatmu. Isinya hanya angka ringkas dan gaya belajarmu, tanpa nama tugas.",
        preparing: "Menyiapkan gambar…",
        failed: "Gambar tidak bisa dibuat di browser ini. Tautan dan teks tetap bisa dibagikan.",
        previewAlt: "Pratinjau kartu Wrapped yang akan dibagikan",
        native: "Bagikan gambar",
        whatsapp: "WhatsApp",
        telegram: "Telegram",
        x: "X",
        download: "Unduh gambar",
        copy: "Salin teks",
        instagramHint: "Untuk Instagram Story atau status WhatsApp: unduh gambarnya, lalu unggah dari galeri. Di HP, “Bagikan gambar” langsung membuka daftar aplikasi.",
        message: ({ period, hours, active, total, persona }) =>
          `Wrapped CitiCho-ku, ${period}: ${hours} dicicil, ${active} dari ${total} hari aktif. Gaya belajarku: ${persona}. Kamu juga bisa mencicil tugas di CitiCho:`,
        fileName: (period) => `citicho-wrapped-${period === "week" ? "7-hari" : "28-hari"}.png`,
        image: { activeDays: "hari aktif", finished: "tugas selesai", streak: "hari streak terpanjang", footer: "Dicicil dengan CitiCho" },
      },
      copied: "Ringkasan tersalin. Tempel di mana saja.",
      copyFailed: "Tidak bisa menyalin. Pilih teksnya secara manual.",
      summary: (lines) => `CitiCho Wrapped\n${lines.join("\n")}`,
      empty: {
        title: "Belum ada yang bisa direkap",
        body: "Belum ada menit kerja di periode ini, jadi Wrapped belum bisa dibuat atau dibagikan. Tandai satu cicilan selesai atau jalankan sesi fokus, lalu kembali ke sini.",
        action: "Buka Hari ini",
      },
    },
    detail: {
      back: "Semua tugas",
      notFound: { title: "Tugas tidak ditemukan", body: "Mungkin sudah dihapus. Kembali ke daftar tugas." },
      focusTitle: "Ruang fokus",
      focusIntro: "Pilih berapa lama kamu mau mengerjakan tugas ini sekarang. Timer membagi waktunya jadi sesi fokus dan jeda.",
      durationLabel: "Lama sesi",
      todayPlan: (hours) => `Jadwal cicilan hari ini: ${hours}`,
      noPlanToday: "Tugas ini tidak dijadwalkan hari ini, tapi kamu tetap bisa mencicilnya.",
      start: "Siapkan timer",
      fullscreen: "Layar penuh",
      exitFullscreen: "Keluar layar penuh",
      finished: "Tugas ini sudah selesai. Buka lagi dari papan tugas bila masih ada yang perlu dikerjakan.",
      planTitle: "Rencana cicilan",
      planIntro: "Hari-hari yang disiapkan jadwal untuk tugas ini.",
      planEmpty: "Belum ada slot. Tambah waktu luang di Pengaturan atau mundurkan tenggatnya.",
      today: "hari ini",
      historyTitle: "Riwayat pengerjaan",
      historyEmpty: "Belum ada cicilan atau sesi fokus untuk tugas ini.",
      historyEntry: (hours, kind) => `${hours} · ${kind === "focus" ? "sesi fokus" : "cicilan"}`,
      undone: (hours) => `${hours} dibatalkan`,
      notesTitle: "Catatan",
      notesEmpty: "Belum ada catatan. Tambahkan lewat tombol Ubah.",
      remaining: (hours) => `Sisa ${hours}`,
      open: (title) => `Buka ruang fokus ${title}`,
      openShort: "Fokus",
      edit: "Ubah",
      deleted: "Tugas dihapus.",
    },
  },
  en: {
    streak: {
      title: "Study streak",
      days: (count) => `${count} ${count === 1 ? "day" : "days"}`,
      unit: (count) => (count === 1 ? "day in a row" : "days in a row"),
      longest: (count) => `Best in the last 8 weeks: ${count} ${count === 1 ? "day" : "days"}`,
      activeToday: "Today is logged. See you tomorrow!",
      atRisk: "Put in at least 30 minutes today to keep your streak alive.",
      start: "One installment today starts a new streak.",
      next: (left, milestone) => `${left} more ${left === 1 ? "day" : "days"} to the ${milestone}-day badge`,
      allReached: "You have collected every badge.",
      calendarLabel: "The last four weeks",
      states: { active: "worked", rest: "day off", missed: "missed", pending: "today, nothing yet" },
      badgesLabel: "Streak badges",
      badge: (days) => `${days} days`,
      rule: "Days off in Settings never break the streak. Only a missed work day starts it over.",
      openWrapped: "See Wrapped",
    },
    wrapped: {
      nav: "Wrapped",
      title: "Your study,",
      emphasis: "Wrapped.",
      intro: "A short recap of your study rhythm, compared with the period before. Every number comes from the installments and focus sessions you logged.",
      periods: { week: "Last 7 days", month: "Last 28 days" },
      periodLabel: "Recap period",
      range: (from, to) => `${from} to ${to}`,
      previous: "Previous card",
      next: "Next card",
      restart: "Play again",
      pause: "Pause",
      play: "Play",
      slideOf: (index, total) => `Card ${index} of ${total}`,
      cover: {
        kicker: "CitiCho Wrapped",
        title: (period) => `Here are your ${period.toLowerCase()}.`,
        body: "Swipe right, or wait for the next card to appear.",
      },
      hours: {
        kicker: "Hours you put in",
        body: (sessions, focus) => `across ${sessions} installments, ${focus} of them focus sessions`,
        up: (percent) => `Up ${percent}% from the period before. Nice trend!`,
        down: (percent) => `Down ${percent}% from the period before. Rhythm goes up and down, that is fine.`,
        same: "Exactly the same as the period before. Steady!",
        firstPeriod: "The period before was empty, so this is your starting point.",
      },
      rhythm: {
        kicker: "Your rhythm",
        activeDays: (active, total) => `Worked on ${active} of ${total} days`,
        bestDay: (day, hours) => `Best day: ${day}, ${hours}`,
        topWeekday: (weekday) => `Most active on ${weekday}`,
        streak: (days) => `Longest streak: ${days} ${days === 1 ? "day" : "days"}`,
        none: "No days with work in this period yet.",
      },
      task: {
        kicker: "The task you stuck with most",
        body: (hours) => `You spent ${hours} on it.`,
        none: "No task was worked on in this period yet.",
      },
      finished: {
        kicker: "Tasks finished",
        count: (count) => `${count} ${count === 1 ? "task" : "tasks"}`,
        onTime: (onTime, total) => `${onTime} of ${total} finished before the due date`,
        none: "No task finished yet. The ones in progress still count on the earlier cards.",
      },
      effort: {
        kicker: "How heavy focus sessions felt",
        value: (value) => `${value} of 5`,
        lighter: "Lighter than the period before.",
        heavier: "Heavier than the period before. Try shorter sessions.",
        steady: "About the same as the period before.",
        none: "Rate your focus sessions at the end to fill this card.",
      },
      persona: {
        kicker: "Your study style",
        names: {
          starter: { name: "Fresh Start", body: "Nothing logged in this period yet. One 30-minute session is enough to begin." },
          steady: { name: "The Steady One", body: "You showed up almost every day. Little by little, never absent." },
          sprinter: { name: "The Sprinter", body: "Most of your work landed on a single day. Try spreading it out so you do not burn out." },
          punctual: { name: "Always On Time", body: "Every task you finished was finished before its due date." },
          installer: { name: "The Installer", body: "You worked across several days. One more day and you are The Steady One." },
        },
      },
      share: {
        title: "Share your Wrapped",
        intro: "The recap card below is made on your device. It only holds short numbers and your study style, never task names.",
        preparing: "Preparing the image…",
        failed: "This browser could not make the image. The link and text can still be shared.",
        previewAlt: "Preview of the Wrapped card to share",
        native: "Share image",
        whatsapp: "WhatsApp",
        telegram: "Telegram",
        x: "X",
        download: "Download image",
        copy: "Copy text",
        instagramHint: "For an Instagram story or WhatsApp status: download the image, then post it from your gallery. On a phone, “Share image” opens the list of apps directly.",
        message: ({ period, hours, active, total, persona }) =>
          `My CitiCho Wrapped, ${period}: ${hours} done bit by bit, active ${active} of ${total} days. My study style: ${persona}. You can plan your tasks in CitiCho too:`,
        fileName: (period) => `citicho-wrapped-${period === "week" ? "7-days" : "28-days"}.png`,
        image: { activeDays: "active days", finished: "tasks finished", streak: "days, longest streak", footer: "Done bit by bit with CitiCho" },
      },
      copied: "Summary copied. Paste it anywhere.",
      copyFailed: "Could not copy. Select the text by hand.",
      summary: (lines) => `CitiCho Wrapped\n${lines.join("\n")}`,
      empty: {
        title: "Nothing to recap yet",
        body: "No worked minutes in this period yet, so there is no Wrapped to make or share. Mark one installment done or run a focus session, then come back.",
        action: "Open Today",
      },
    },
    detail: {
      back: "All tasks",
      notFound: { title: "Task not found", body: "It may have been deleted. Go back to the task list." },
      focusTitle: "Focus room",
      focusIntro: "Choose how long you want to work on this task now. The timer splits it into focus blocks and breaks.",
      durationLabel: "Session length",
      todayPlan: (hours) => `Planned for today: ${hours}`,
      noPlanToday: "This task is not planned for today, but you can still work on it.",
      start: "Set up the timer",
      fullscreen: "Full screen",
      exitFullscreen: "Exit full screen",
      finished: "This task is finished. Reopen it from the board if something is left.",
      planTitle: "Installment plan",
      planIntro: "The days the schedule set aside for this task.",
      planEmpty: "No slot yet. Add free time in Settings or move the due date later.",
      today: "today",
      historyTitle: "Work history",
      historyEmpty: "No installments or focus sessions for this task yet.",
      historyEntry: (hours, kind) => `${hours} · ${kind === "focus" ? "focus session" : "installment"}`,
      undone: (hours) => `${hours} undone`,
      notesTitle: "Notes",
      notesEmpty: "No notes yet. Add some with Edit.",
      remaining: (hours) => `${hours} left`,
      open: (title) => `Open the focus room for ${title}`,
      openShort: "Focus",
      edit: "Edit",
      deleted: "Task deleted.",
    },
  },
};

/** How the hours compare with the period before, as one sentence. */
export function wrappedTrend(wrapped: Wrapped, language: Language): string {
  const hours = progressContent[language].wrapped.hours;
  if (wrapped.changePercent === null) return hours.firstPeriod;
  if (wrapped.changePercent > 0) return hours.up(wrapped.changePercent);
  if (wrapped.changePercent < 0) return hours.down(Math.abs(wrapped.changePercent));
  return hours.same;
}
