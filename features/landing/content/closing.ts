import type { Localized } from "./localized";

export interface ClosingContent {
  tag: string;
  heading: string;
  emphasis: string;
  body: string;
  points: string[];
  demoAction: string;
  demoPending: string;
  signUpAction: string;
  dashboardAction: string;
  stickerHint: string;
}

export const closingContent: Localized<ClosingContent> = {
  id: {
    tag: "Mulai hari ini",
    heading: "Tugas berikutnya,",
    emphasis: "dicicil dari sekarang.",
    body: "Catat satu tugas, biarkan CitiCho membaginya ke hari-hari sebelum tenggat, lalu kumpulkan streak tiap kali kamu mencicil.",
    points: ["Halaman fokus per tugas", "Streak dan Wrapped mingguan", "Asisten yang membaca file soal"],
    demoAction: "Coba akun demo",
    demoPending: "Membuka akun demo...",
    signUpAction: "Buat akun gratis",
    dashboardAction: "Lanjut ke Dashboard",
    stickerHint: "Psst, stikernya bisa ditarik.",
  },
  en: {
    tag: "Start today",
    heading: "Your next task,",
    emphasis: "chipped away from now.",
    body: "Note one task, let CitiCho split it across the days before it is due, then collect a streak every time you put in an installment.",
    points: ["A focus page for each task", "Streaks and a weekly Wrapped", "An assistant that reads assignment files"],
    demoAction: "Try the demo account",
    demoPending: "Opening the demo account...",
    signUpAction: "Create a free account",
    dashboardAction: "Continue to Dashboard",
    stickerHint: "Psst, you can pull the stickers.",
  },
};
