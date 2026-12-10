import type { Localized } from "./localized";

export interface DemoBandContent {
  heading: string;
  body: string;
  action: string;
  pending: string;
  credentialsLink: string;
}

export const demoBandContent: Localized<DemoBandContent> = {
  id: {
    heading: "Mau lihat dulu?",
    body: "Akun demo berisi lima tenggat contoh, satu roadmap, dan riwayat sesi fokus, semuanya berlabel Data simulasi. Akun ini dipakai bersama pengunjung lain, jadi isinya bisa berubah. Tombol Reset di dalam aplikasi mengembalikan data awal.",
    action: "Masuk dengan akun demo",
    pending: "Membuka akun demo...",
    credentialsLink: "Lihat email dan kata sandinya",
  },
  en: {
    heading: "Want a look first?",
    body: "The demo account holds five sample deadlines, a roadmap and a history of focus sessions, all labelled Simulated data. Other visitors share it, so its contents may change. The Reset button inside the app restores the starting data.",
    action: "Sign in to the demo account",
    pending: "Opening the demo account...",
    credentialsLink: "See its email and password",
  },
};
