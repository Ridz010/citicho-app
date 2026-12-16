import type { Localized } from "./localized";

export type TogetherFeatureId = "friends" | "tasks" | "streak" | "chat" | "workload" | "wrapped";

export interface TogetherFeature {
  id: TogetherFeatureId;
  name: string;
  description: string;
  /** A short "what you actually do" line, shown as a sticky note. */
  example: string;
}

export interface TogetherContent {
  label: string;
  headingLead: string;
  headingEmphasis: string;
  intro: string;
  features: TogetherFeature[];
  privacyTitle: string;
  privacy: string[];
  flowTitle: string;
  flow: { title: string; body: string }[];
  guideLink: string;
  guideHint: string;
}

export const togetherContent: Localized<TogetherContent> = {
  id: {
    label: "Bersama",
    headingLead: "Kerja kelompok,",
    headingEmphasis: "tanpa saling tunggu.",
    intro:
      "CitiCho bukan cuma planner pribadi. Ajak teman, buat kelompok, bagi tugas jadi bagian kecil, lalu lihat siapa mengerjakan apa. Semua dengan akun sungguhan, bukan simulasi.",
    features: [
      {
        id: "friends",
        name: "Teman & kelompok",
        description:
          "Pilih teman dari daftar pengguna, lalu buat kelompok untuk satu mata kuliah atau proyek. Undang lewat daftar teman atau tautan undangan.",
        example: "Tambah Raka → Buat “Basis Data A”",
      },
      {
        id: "tasks",
        name: "Tugas Kelompok",
        description:
          "Satu tugas besar dipecah jadi beberapa bagian. Tiap anggota memilih sendiri bagiannya, dan bagian itu masuk ke jadwal pribadinya.",
        example: "Bab 2 · 3 jam · diambil Alya",
      },
      {
        id: "streak",
        name: "Streak Bersama & Senggol",
        description:
          "Streak kelompok bertambah saat semua anggota bekerja minimal 30 menit hari itu. Ada yang belum? Senggol dengan pesan penyemangat.",
        example: "🔥 12 hari · tinggal Dimas",
      },
      {
        id: "chat",
        name: "Obrolan & tag",
        description:
          "Ngobrol langsung di kelompok, tag satu orang atau @semua sekaligus, dan bagikan kartu progres tanpa membuka nama tugasmu.",
        example: "@semua rapat jam 7 ya",
      },
      {
        id: "workload",
        name: "Peta Beban kelompok",
        description:
          "Lihat siapa yang sedang lega dan siapa yang kewalahan minggu ini, dihitung dari jadwal masing-masing. Bagi ulang tugas sebelum ada yang tumbang.",
        example: "Raka overload minggu depan",
      },
      {
        id: "wrapped",
        name: "Kontribusi & Wrapped Bersama",
        description:
          "Setiap cicilan yang selesai tercatat sebagai kontribusi. Di akhir periode, buat rekap bersama yang bisa dibagikan sebagai gambar.",
        example: "Bulan ini: 42 jam bersama",
      },
    ],
    privacyTitle: "Yang dibagikan, kamu yang atur",
    privacy: [
      "Nama tugas, catatan, dan jadwal pribadimu tidak pernah dibagikan ke kelompok.",
      "Peta Beban punya tiga tingkat: tertutup, ringkas, atau rinci. Bawaannya tertutup.",
      "Berbagi progres otomatis ke obrolan bawaannya mati.",
    ],
    flowTitle: "Alurnya, dalam empat langkah",
    flow: [
      { title: "Tambah teman", body: "Pilih dari daftar, tunggu diterima." },
      { title: "Buat kelompok", body: "Undang teman ke dalamnya." },
      { title: "Bagi tugas", body: "Tiap orang ambil bagiannya." },
      { title: "Cicil & tandai selesai", body: "Kontribusi tercatat otomatis." },
    ],
    guideLink: "Baca panduan lengkap",
    guideHint: "Langkah demi langkah memakai dashboard, dari tugas pertama sampai Wrapped.",
  },
  en: {
    label: "Together",
    headingLead: "Group work,",
    headingEmphasis: "without the waiting.",
    intro:
      "CitiCho is not only a personal planner. Add friends, make a group, split a task into small parts, and see who is doing what. All with real accounts, not a simulation.",
    features: [
      {
        id: "friends",
        name: "Friends & groups",
        description:
          "Pick friends from the list of users, then make a group for one course or project. Invite from your friends list or with an invite link.",
        example: "Add Raka → Create “Databases A”",
      },
      {
        id: "tasks",
        name: "Group tasks",
        description:
          "One big task is split into parts. Each member picks their own part, and it lands in their personal plan.",
        example: "Chapter 2 · 3 hours · taken by Alya",
      },
      {
        id: "streak",
        name: "Shared streak & nudges",
        description:
          "The group streak grows when every member works at least 30 minutes that day. Someone missing? Nudge them with a friendly message.",
        example: "🔥 12 days · waiting for Dimas",
      },
      {
        id: "chat",
        name: "Chat & tags",
        description:
          "Talk inside the group, tag one person or @everyone at once, and share a progress card without revealing your task names.",
        example: "@everyone meeting at 7",
      },
      {
        id: "workload",
        name: "Group workload map",
        description:
          "See who is comfortable and who is overloaded this week, worked out from each member's own plan. Re-split work before someone burns out.",
        example: "Raka is overloaded next week",
      },
      {
        id: "wrapped",
        name: "Contribution & shared Wrapped",
        description:
          "Every finished installment counts as contribution. At the end of a period, make a shared recap you can post as an image.",
        example: "This month: 42 hours together",
      },
    ],
    privacyTitle: "You choose what is shared",
    privacy: [
      "Your task names, notes and personal schedule are never shared with the group.",
      "The workload map has three levels: hidden, summary or detailed. Hidden is the default.",
      "Automatic progress cards in the chat are off by default.",
    ],
    flowTitle: "The flow, in four steps",
    flow: [
      { title: "Add friends", body: "Pick from the list, wait for a yes." },
      { title: "Create a group", body: "Invite your friends in." },
      { title: "Split the task", body: "Everyone takes a part." },
      { title: "Work & mark done", body: "Contribution is recorded by itself." },
    ],
    guideLink: "Read the full guide",
    guideHint: "Step by step through the dashboard, from your first task to Wrapped.",
  },
};
