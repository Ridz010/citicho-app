import { routes } from "@/lib/routes";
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

/*
 * Each answer describes how the app behaves today. Thresholds and limits come
 * from the code: lib/workload.ts (70%), features/assistant/file-kind.ts (file
 * types, 4 MB) and features/planner/domain/wellbeing.ts (learning from ratings).
 */
export const faqContent: Localized<FaqContent> = {
  id: {
    label: "FAQ",
    headingLead: "Sebelum mulai",
    headingEmphasis: "mencicil.",
    intro: "Pertanyaan yang biasanya muncul sebelum membuat akun.",
    entries: [
      {
        id: "faq-sendiri",
        question: "CitiCho untuk siapa?",
        answer:
          "Untuk mahasiswa yang mengatur tugasnya sendiri. Setiap akun hanya melihat tenggatnya sendiri; tidak ada ruang kelas atau data teman yang ikut terlihat.",
      },
      {
        id: "faq-status",
        question: "Apa bedanya Lega, Padat, dan Overload?",
        answer:
          "Lega berarti beban paling banyak 70% dari waktu luangmu. Padat berarti di atas 70% sampai pas dengan waktu luang. Overload berarti bebannya melebihi waktu luang.",
      },
      {
        id: "faq-berkas",
        question: "Berkas apa yang bisa dibaca, dan apakah disimpan?",
        answer:
          "PDF, DOCX, teks, dan foto (PNG, JPG, WEBP) sampai 4 MB. Isinya dibaca sekali untuk menyiapkan isian tugas, lalu berkasnya dibuang. Saat kuota asisten habis, pilih Baca tanpa AI: teksnya dipisah dengan aturan sederhana dan foto dibaca dengan OCR di perangkatmu. Yang tersimpan hanya tugas yang kamu periksa dan simpan sendiri.",
      },
      {
        id: "faq-belajar",
        question: "Bagaimana perkiraan jamnya menyesuaikan diriku?",
        answer:
          "Setiap selesai sesi fokus, kamu menilai seberapa berat rasanya. Kalau tugas dengan tingkat kesulitan tertentu terus terasa lebih berat dari perkiraan, bobotnya dinaikkan untuk jadwal berikutnya, dan sebaliknya.",
      },
      {
        id: "faq-demo",
        question: "Apakah yang kucoba di akun demo tersimpan?",
        answer:
          "Ya, tetapi akun demo dipakai bersama pengunjung lain dan bisa direset ke data awal kapan saja. Untuk menyimpan tenggatmu sendiri, buat akun dengan email.",
        link: { label: "Ke bagian akun demo", href: demoHref },
      },
      {
        id: sectionIds.accountQuestion,
        question: "Bagaimana cara masuk atau mencoba tanpa mendaftar?",
        answer:
          "Daftar dengan email untuk menyimpan tenggatmu sendiri. Kalau ingin melihat dulu, halaman Masuk menyediakan akun demo bersama berisi lima tenggat contoh berlabel Data simulasi.",
        link: { label: "Buka halaman Masuk", href: routes.login },
      },
    ],
  },
  en: {
    label: "FAQ",
    headingLead: "Before you",
    headingEmphasis: "start splitting.",
    intro: "Questions that usually come up before signing up.",
    entries: [
      {
        id: "faq-sendiri",
        question: "Who is CitiCho for?",
        answer:
          "Students who plan their own coursework. Each account only sees its own deadlines; there are no class rooms and no one else’s data in view.",
      },
      {
        id: "faq-status",
        question:
          "What’s the difference between Comfortable, Busy and Overload?",
        answer:
          "Comfortable means the load is at most 70% of your free time. Busy means above 70% up to all of it. Overload means the load is more than your free time.",
      },
      {
        id: "faq-berkas",
        question: "Which files can it read, and are they kept?",
        answer:
          "PDF, DOCX, plain text and photos (PNG, JPG, WEBP) up to 4 MB. The content is read once to prepare the task form, then the file is dropped. When the assistant’s quota runs out, choose Read without AI: the text is split with simple rules and photos are read with OCR on your device. Only the tasks you check and save are stored.",
      },
      {
        id: "faq-belajar",
        question: "How do the hour estimates adapt to me?",
        answer:
          "After each focus session you rate how heavy it felt. If tasks at a given difficulty keep feeling heavier than estimated, their weight goes up for the next plan, and the other way round.",
      },
      {
        id: "faq-demo",
        question: "Is what I do in the demo account saved?",
        answer:
          "Yes, but the demo account is shared with other visitors and can be reset to its starting data at any time. To keep your own deadlines, create an account with your email.",
        link: { label: "Go to the demo account", href: demoHref },
      },
      {
        id: sectionIds.accountQuestion,
        question: "How do I sign in, or try it without signing up?",
        answer:
          "Sign up with your email to keep your own deadlines. To look around first, the sign-in page offers a shared demo account with five sample deadlines labelled Simulated data.",
        link: { label: "Open the sign-in page", href: routes.login },
      },
    ],
  },
};
