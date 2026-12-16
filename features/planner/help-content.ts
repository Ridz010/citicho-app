import type { Language } from "@/lib/preferences";
import { routes } from "@/lib/routes";

/**
 * Short in-place explanations ("?" next to a number) and the "what happens
 * next" lines of the first-steps card. Each points to the guide section that
 * says the same thing in full.
 */
export interface HelpTopic {
  title: string;
  body: string;
  href: string;
}

export interface HelpContent {
  open: (topic: string) => string;
  more: string;
  topics: {
    score: HelpTopic;
    streak: HelpTopic;
    week: HelpTopic;
    today: HelpTopic;
    groupStreak: HelpTopic;
  };
  next: { capacity: string; task: string; work: string };
  guide: string;
  later: string;
  close: string;
}

const guide = (anchor: string) => `${routes.guide}#${anchor}`;

export const helpContent: Record<Language, HelpContent> = {
  id: {
    open: (topic) => `Apa arti ${topic}?`,
    more: "Baca selengkapnya di Panduan",
    topics: {
      score: {
        title: "Skor Beban",
        body: "Persen jam luang yang sudah terisi tugas, dengan tugas sulit dihitung lebih berat. Sampai 70 lega, 71–100 padat, di atas 100 berarti tugasnya melebihi waktu luangmu.",
        href: guide("skor"),
      },
      streak: {
        title: "Streak pribadi",
        body: "Hari kerja berturut-turut dengan minimal 30 menit kerja. Hari libur yang kamu atur di Pengaturan tidak memutusnya.",
        href: guide("angka"),
      },
      week: {
        title: "Beban per minggu",
        body: "Tiap kolom satu minggu: jam yang dijadwalkan dibanding jam luangmu. Warna mengikuti Skor Beban minggu itu.",
        href: guide("jadwal"),
      },
      today: {
        title: "Rencana hari ini",
        body: "Potongan 30 menit dari tugas-tugasmu yang sebaiknya dikerjakan hari ini. Tekan Selesai dicicil setiap satu potongan beres; menitnya tercatat sebagai progres dan kontribusi.",
        href: guide("jadwal"),
      },
      groupStreak: {
        title: "Streak bersama",
        body: "Bertambah satu setiap hari semua anggota kelompok bekerja minimal 30 menit. Menit kerjamu otomatis terhitung, tanpa perlu dikirim manual.",
        href: guide("bersama"),
      },
    },
    next: {
      capacity: "Setelah ini, CitiCho tahu berapa banyak waktu yang boleh dipakai per hari.",
      task: "Setelah disimpan, tugasnya langsung dipotong jadi cicilan 30 menit sampai sehari sebelum tenggat.",
      work: "Setiap cicilan yang ditandai selesai menambah streak, statistik, dan kontribusimu di kelompok.",
    },
    guide: "Bingung dengan angka-angkanya? Buka Panduan",
    later: "Sembunyikan",
    close: "Tutup penjelasan",
  },
  en: {
    open: (topic) => `What does ${topic} mean?`,
    more: "Read more in the Guide",
    topics: {
      score: {
        title: "Workload Score",
        body: "The percent of your free hours filled with tasks, with hard tasks counted heavier. Up to 70 is comfortable, 71–100 busy, above 100 means more work than free time.",
        href: guide("score"),
      },
      streak: {
        title: "Personal streak",
        body: "Work days in a row with at least 30 minutes of work. Days off set in Settings do not break it.",
        href: guide("numbers"),
      },
      week: {
        title: "Load per week",
        body: "Each column is one week: planned hours against your free hours. The colour follows that week's Workload Score.",
        href: guide("plan"),
      },
      today: {
        title: "Today's plan",
        body: "The 30-minute pieces of your tasks best done today. Press Done for today after each piece; the minutes count as progress and contribution.",
        href: guide("plan"),
      },
      groupStreak: {
        title: "Shared streak",
        body: "Grows by one each day every group member works at least 30 minutes. Your worked minutes count by themselves, nothing to send by hand.",
        href: guide("together"),
      },
    },
    next: {
      capacity: "After this, CitiCho knows how much time it may use each day.",
      task: "Once saved, the task is split into 30-minute installments up to the day before it is due.",
      work: "Every installment marked done adds to your streak, statistics and group contribution.",
    },
    guide: "Unsure what the numbers mean? Open the Guide",
    later: "Hide",
    close: "Close explanation",
  },
};
