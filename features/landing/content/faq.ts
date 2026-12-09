import { sectionIds, type Localized } from "./localized";

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  link?: { label: string; href: string };
}

export interface FaqContent {
  label: string;
  headingLead: string;
  headingEmphasis: string;
  intro: string;
  entries: FaqEntry[];
}

const demoHref = `#${sectionIds.demo}`;

export const faqContent: Localized<FaqContent> = {
  id: {
    label: "FAQ",
    headingLead: "Sebelum mulai",
    headingEmphasis: "mencicil.",
    intro:
      "Jawaban di sini mengikuti aturan yang sudah disepakati untuk CitiCho. Aplikasinya masih dibangun, jadi beberapa bagian ditulis sebagai rancangan.",
    entries: [
      {
        id: "faq-sendiri",
        question: "Bisa dipakai sendiri, tanpa kelas atau tim?",
        answer:
          "Bisa. Satu tenggat pribadi ditambah waktu luangmu sudah cukup untuk mendapat jadwal. Ruang bersama untuk kelas atau tim hanya pilihan.",
      },
      {
        id: "faq-status",
        question: "Apa bedanya Lega, Padat, dan Overload?",
        answer:
          "Lega berarti beban paling banyak 70% dari waktu luangmu. Padat berarti di atas 70% sampai pas dengan waktu luang. Overload berarti bebannya melebihi waktu luang.",
      },
      {
        id: "faq-privasi",
        question: "Kenapa ada minggu yang tidak tampil di Peta Beban kelas?",
        answer:
          "Peta Beban hanya menampilkan minggu dengan minimal lima kontributor. Kalau kurang, yang muncul hanya pesan “Data belum cukup (minimal 5 kontributor)”, supaya beban satu orang tidak bisa ditebak dari angka gabungan.",
      },
      {
        id: "faq-usulan",
        question:
          "Kalau pengelola mencoba tanggal baru, apakah tenggat langsung berubah?",
        answer:
          "Tidak. Simulator menyimpan hasilnya sebagai usulan yang menunggu keputusan. Tenggat asli tetap berlaku selama usulan itu menunggu.",
      },
      {
        id: "faq-demo",
        question: "Apakah yang kucoba di Ruang Demo tersimpan?",
        answer:
          "Ruang Demo memakai data simulasi dan tidak memerlukan akun. Di aplikasi nanti, setiap pengunjung mendapat salinan datanya sendiri yang bisa direset ke awal.",
        link: { label: "Buka Ruang Demo", href: demoHref },
      },
      {
        id: sectionIds.accountQuestion,
        question: "Kapan bisa masuk atau daftar?",
        answer:
          "Akses akun sedang disiapkan dan belum bisa dipakai. Untuk sekarang, kamu bisa mencoba hitungan beban lewat Ruang Demo.",
        link: { label: "Coba Ruang Demo", href: demoHref },
      },
    ],
  },
  en: {
    label: "FAQ",
    headingLead: "Before you",
    headingEmphasis: "start splitting.",
    intro:
      "These answers follow the rules agreed for CitiCho. The app is still being built, so some parts describe the planned design.",
    entries: [
      {
        id: "faq-sendiri",
        question: "Can I use it on my own, without a class or team?",
        answer:
          "Yes. One personal deadline plus your free time is enough to get a plan. Shared rooms for a class or team are optional.",
      },
      {
        id: "faq-status",
        question:
          "What’s the difference between Comfortable, Busy and Overload?",
        answer:
          "Comfortable means the load is at most 70% of your free time. Busy means above 70% up to all of it. Overload means the load is more than your free time.",
      },
      {
        id: "faq-privasi",
        question: "Why are some weeks missing from a class workload map?",
        answer:
          "The map only shows weeks with at least five contributors. Below that it shows “Not enough data (at least 5 contributors)”, so no one’s load can be worked out from the total.",
      },
      {
        id: "faq-usulan",
        question:
          "If a manager tries a new date, does the deadline change right away?",
        answer:
          "No. The simulator saves the result as a pending proposal. The original deadline stands while that proposal is pending.",
      },
      {
        id: "faq-demo",
        question: "Is what I try in the demo room saved?",
        answer:
          "The demo room uses simulated data and needs no account. In the full app, each visitor gets their own copy of the data that can be reset.",
        link: { label: "Open the demo room", href: demoHref },
      },
      {
        id: sectionIds.accountQuestion,
        question: "When can I log in or sign up?",
        answer:
          "Accounts are still being prepared and can’t be used yet. For now, you can try the workload maths in the demo room.",
        link: { label: "Try the demo room", href: demoHref },
      },
    ],
  },
};
