import type { Localized } from "./localized";

export interface DemoBandContent {
  motto: string;
  pauseLabel: string;
  playLabel: string;
  heading: string;
  body: string;
  action: string;
  note: string;
}

export const demoBandContent: Localized<DemoBandContent> = {
  id: {
    motto: "Jumat kumpul / Hari ini cicil",
    pauseLabel: "Jeda pita teks",
    playLabel: "Putar pita teks",
    heading: "Belum mau bikin akun?",
    body: "Ruang Demo memakai contoh empat minggu. Geser kapasitasmu dan lihat minggu mana yang berubah jadi Padat atau Overload.",
    action: "Coba Ruang Demo",
    note: "Tanpa login. Semua angka berlabel data simulasi.",
  },
  en: {
    motto: "Due Friday / Start today",
    pauseLabel: "Pause text ribbon",
    playLabel: "Play text ribbon",
    heading: "Not ready for an account?",
    body: "The demo room uses a four-week example. Change your capacity and see which weeks turn Busy or Overload.",
    action: "Try the demo room",
    note: "No login. Every number is labelled as simulated.",
  },
};
