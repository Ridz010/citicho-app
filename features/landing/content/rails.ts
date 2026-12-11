import { sectionIds, type Localized, type SectionId } from "./localized";

/** The page sections the side rails follow, in page order. */
export const railSections = [
  sectionIds.home,
  sectionIds.problem,
  sectionIds.benefits,
  sectionIds.howItWorks,
  sectionIds.features,
  sectionIds.demo,
  sectionIds.faq,
] as const satisfies readonly SectionId[];

export type RailSection = (typeof railSections)[number];

export interface RailsContent {
  navLabel: string;
  labels: Record<RailSection, string>;
  noteTitle: string;
  /** One fact per section. Each one describes what the app does today. */
  tips: Record<RailSection, string>;
  gridTitle: string;
  gridCaption: string;
}

export const railsContent: Localized<RailsContent> = {
  id: {
    navLabel: "Bagian halaman",
    labels: {
      [sectionIds.home]: "Beranda",
      [sectionIds.problem]: "Masalah",
      [sectionIds.benefits]: "Manfaat",
      [sectionIds.howItWorks]: "Cara kerja",
      [sectionIds.features]: "Fitur",
      [sectionIds.demo]: "Demo",
      [sectionIds.faq]: "FAQ",
    },
    noteTitle: "Catatan kecil",
    tips: {
      [sectionIds.home]: "Tulis satu tenggat. CitiCho membaginya jadi sesi kecil sampai hari pengumpulan.",
      [sectionIds.problem]: "Tugas besar terasa ringan kalau dicicil sedikit setiap hari kerja.",
      [sectionIds.benefits]: "Hari yang bebannya lewat dari 70% waktu luang ditandai Padat sebelum kamu kewalahan.",
      [sectionIds.howItWorks]: "Belum tahu cara mulai? Tulis satu kalimat, unggah file soal, atau isi sendiri.",
      [sectionIds.features]: "Streak hanya menghitung hari kerjamu. Hari libur tidak memutusnya.",
      [sectionIds.demo]: "Akun demo tidak perlu daftar. Datanya bisa direset kapan saja.",
      [sectionIds.faq]: "File soal hanya dibaca, lalu dibuang. Saat kuota asisten habis, isinya tetap bisa dibaca tanpa AI.",
    },
    gridTitle: "Jadwal cicil",
    gridCaption: "Kotaknya terisi sambil kamu menggulir, seperti tugas yang dicicil.",
  },
  en: {
    navLabel: "Page sections",
    labels: {
      [sectionIds.home]: "Home",
      [sectionIds.problem]: "Problem",
      [sectionIds.benefits]: "Benefits",
      [sectionIds.howItWorks]: "How it works",
      [sectionIds.features]: "Features",
      [sectionIds.demo]: "Demo",
      [sectionIds.faq]: "FAQ",
    },
    noteTitle: "A small note",
    tips: {
      [sectionIds.home]: "Write one deadline. CitiCho splits it into small sessions until the due day.",
      [sectionIds.problem]: "A big task feels lighter when you do a little of it every work day.",
      [sectionIds.benefits]: "Days that use more than 70% of your free time are marked Busy before they overwhelm you.",
      [sectionIds.howItWorks]: "Not sure how to start? Write one sentence, upload the assignment, or fill it in yourself.",
      [sectionIds.features]: "Your streak only counts work days. Days off never break it.",
      [sectionIds.demo]: "The demo account needs no sign-up. Its data can be reset at any time.",
      [sectionIds.faq]: "Assignment files are only read, then discarded. When the assistant's quota runs out, they can still be read without the AI.",
    },
    gridTitle: "Installment plan",
    gridCaption: "The cells fill as you scroll, the way a task gets done bit by bit.",
  },
};
