import type { Localized } from "./localized";

export interface DemoPreviewRow {
  task: string;
  step: string;
  hours: string;
  cells: number;
  status: "comfortable" | "busy";
}

export interface DemoBandContent {
  motto: string;
  pauseLabel: string;
  playLabel: string;
  heading: string;
  body: string;
  action: string;
  pending: string;
  credentialsLink: string;
  dashboardAction: string;
  preview: {
    sampleLabel: string;
    title: string;
    rows: DemoPreviewRow[];
    focusLabel: string;
    focusClock: string;
    noteTitle: string;
    note: string;
  };
}

/* The preview mirrors the demo account's Today page (same five-deadline seed),
   drawn as a picture behind the call to action. */
export const demoBandContent: Localized<DemoBandContent> = {
  id: {
    motto: "Jumat kumpul / Hari ini cicil",
    pauseLabel: "Jeda pita teks",
    playLabel: "Putar pita teks",
    heading: "Mau lihat dulu?",
    body: "Akun demo berisi lima tenggat contoh, satu roadmap, dan riwayat sesi fokus, semuanya berlabel Data simulasi. Akun ini dipakai bersama pengunjung lain, jadi isinya bisa berubah. Tombol Reset di dalam aplikasi mengembalikan data awal.",
    action: "Masuk dengan akun demo",
    pending: "Membuka akun demo...",
    credentialsLink: "Lihat email dan kata sandinya",
    dashboardAction: "Kembali ke Dashboard",
    preview: {
      sampleLabel: "Data simulasi",
      title: "Hari ini",
      rows: [
        { task: "Laporan Basis Data", step: "Tulis dan uji query", hours: "2 j", cells: 4, status: "comfortable" },
        { task: "Kuis Statistika", step: "Latihan soal bab 4", hours: "1 j", cells: 2, status: "comfortable" },
        { task: "Presentasi Jaringan Komputer", step: "Susun slide subnetting", hours: "1,5 j", cells: 3, status: "busy" },
      ],
      focusLabel: "Sesi fokus",
      focusClock: "30:00",
      noteTitle: "Catatan untukmu",
      note: "Jumat padat. Cicil laporan hari ini supaya Kamis tetap longgar.",
    },
  },
  en: {
    motto: "Due Friday / Start today",
    pauseLabel: "Pause text ribbon",
    playLabel: "Play text ribbon",
    heading: "Want a look first?",
    body: "The demo account holds five sample deadlines, a roadmap and a history of focus sessions, all labelled Simulated data. Other visitors share it, so its contents may change. The Reset button inside the app restores the starting data.",
    action: "Sign in to the demo account",
    pending: "Opening the demo account...",
    credentialsLink: "See its email and password",
    dashboardAction: "Back to Dashboard",
    preview: {
      sampleLabel: "Simulated data",
      title: "Today",
      rows: [
        { task: "Database report", step: "Write and test the queries", hours: "2 h", cells: 4, status: "comfortable" },
        { task: "Statistics quiz", step: "Practice chapter 4", hours: "1 h", cells: 2, status: "comfortable" },
        { task: "Computer networks talk", step: "Draft the subnetting slides", hours: "1.5 h", cells: 3, status: "busy" },
      ],
      focusLabel: "Focus session",
      focusClock: "30:00",
      noteTitle: "A note for you",
      note: "Friday is busy. Work on the report today so Thursday stays light.",
    },
  },
};
