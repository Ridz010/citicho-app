import type { Language } from "@/lib/preferences";

/**
 * Copy for the clarity pass over the social pages: tags in the chat, the
 * progress card, the contribution board, the readable maps, the step-by-step
 * hints and the people list for adding friends.
 */
export interface SocialUxContent {
  mentions: {
    button: string;
    pickerTitle: string;
    all: string;
    allHint: string;
    allWord: string;
    noOthers: string;
    youWereTagged: string;
    taggedAll: string;
    hint: string;
  };
  share: {
    title: string;
    intro: string;
    todayLabel: string;
    streakLabel: string;
    todayValue: (hours: string, sessions: number) => string;
    streakValue: (days: number) => string;
    todayEmpty: string;
    streakEmpty: string;
    send: string;
    sending: string;
    preview: string;
    privacy: string;
  };
  card: {
    today: string;
    streak: string;
    focus: string;
    installment: string;
    finishedTask: string;
    sessions: (count: number) => string;
    best: (days: number) => string;
    days: string;
    noneYet: string;
  };
  contribution: {
    title: string;
    intro: string;
    week: string;
    columns: { member: string; minutes: string; days: string; parts: string };
    daysValue: (days: number, of: number) => string;
    partsValue: (done: number, held: number) => string;
    hidden: string;
    hiddenNote: string;
    empty: { title: string; body: string; action: string };
    legend: { done: string; held: string };
    top: (name: string) => string;
  };
  shares: {
    title: string;
    intro: string;
    doneLabel: string;
    leftLabel: string;
    openLabel: (hours: string) => string;
    of: (done: string, held: string) => string;
    percent: (value: number) => string;
    nothing: string;
    empty: { title: string; body: string };
    partsCount: (count: number) => string;
  };
  workload: {
    matrixTitle: string;
    matrixIntro: string;
    member: string;
    today: string;
    week: (date: string) => string;
    legendTitle: string;
    legend: { comfortable: string; busy: string; overload: string; none: string; hidden: string };
    scoreHelp: string;
    medianRow: string;
    hiddenCell: string;
    noneCell: string;
    weekdays: readonly string[];
    calendarHelp: string;
  };
  steps: {
    social: {
      title: string;
      intro: string;
      items: { title: string; body: string; done: string }[];
      next: string;
    };
    tasks: {
      title: string;
      items: { title: string; body: string }[];
    };
    claimNext: string;
  };
  directory: {
    title: string;
    intro: string;
    filter: string;
    filterPlaceholder: string;
    empty: string;
    noMatch: string;
    more: string;
    loading: string;
    add: string;
    accept: string;
  };
  wrapped: {
    emptyTitle: string;
    emptyBody: string;
    emptyHidden: (count: number) => string;
    emptyAction: string;
    oldEmpty: string;
  };
  live: string;
}

const id: SocialUxContent = {
  mentions: {
    button: "Tag",
    pickerTitle: "Tag anggota",
    all: "Semua anggota",
    allHint: "Semua anggota dapat notifikasi",
    allWord: "semua",
    noOthers: "Belum ada anggota lain untuk ditag.",
    youWereTagged: "Kamu ditag",
    taggedAll: "Tag semua",
    hint: "Ketik @ atau tekan Tag untuk menyebut anggota. Yang ditag langsung dapat notifikasi.",
  },
  share: {
    title: "Bagikan progres",
    intro: "Kirim kartu ringkas ke obrolan. Hanya angka yang dibagikan, tanpa nama tugas atau catatan.",
    todayLabel: "Kontribusi hari ini",
    streakLabel: "Streak pribadiku",
    todayValue: (hours, sessions) => `${hours}${sessions ? ` · ${sessions} sesi fokus` : ""}`,
    streakValue: (days) => `${days} hari berturut-turut`,
    todayEmpty: "Belum ada progres hari ini. Tandai satu cicilan selesai atau jalankan sesi fokus, lalu bagikan.",
    streakEmpty: "Streak pribadimu masih 0. Kerjakan minimal 30 menit hari ini untuk memulainya.",
    send: "Bagikan",
    sending: "Membagikan…",
    preview: "Yang akan terkirim",
    privacy: "Nama tugas, catatan, dan jadwalmu tidak ikut terkirim.",
  },
  card: {
    today: "Progres hari ini",
    streak: "Streak pribadi",
    focus: "Sesi fokus selesai",
    installment: "Cicilan selesai",
    finishedTask: "Satu tugas tuntas",
    sessions: (count) => `${count} sesi fokus`,
    best: (days) => `Rekor ${days} hari`,
    days: "hari",
    noneYet: "Belum ada progres",
  },
  contribution: {
    title: "Kontribusi anggota",
    intro: "Siapa mengerjakan apa dalam 7 hari terakhir. Menit dihitung dari cicilan dan sesi fokus yang ditandai selesai.",
    week: "7 hari terakhir",
    columns: { member: "Anggota", minutes: "Waktu kerja", days: "Hari aktif", parts: "Bagian tugas" },
    daysValue: (days, of) => `${days}/${of} hari`,
    partsValue: (done, held) => (held ? `${done}/${held} selesai` : "—"),
    hidden: "Disembunyikan",
    hiddenNote: "“Disembunyikan” berarti anggota memilih tidak membagikan menitnya. Hari aktifnya tetap terhitung untuk streak.",
    empty: {
      title: "Belum ada kontribusi minggu ini",
      body: "Kontribusi muncul di sini begitu seseorang menandai cicilan selesai, menyelesaikan sesi fokus, atau menandai tugas selesai.",
      action: "Mulai dari Hari ini",
    },
    legend: { done: "Selesai", held: "Sedang dikerjakan" },
    top: (name) => `Paling aktif minggu ini: ${name}`,
  },
  shares: {
    title: "Pembagian tugas",
    intro: "Berapa jam tugas kelompok yang dipegang tiap anggota, dan berapa yang sudah selesai.",
    doneLabel: "Selesai",
    leftLabel: "Belum selesai",
    openLabel: (hours) => `${hours} belum diambil siapa pun`,
    of: (done, held) => `${done} dari ${held}`,
    percent: (value) => `${value}% selesai`,
    nothing: "Belum mengambil bagian",
    empty: {
      title: "Belum ada bagian yang diambil",
      body: "Setelah anggota menekan “Ambil bagian ini”, porsi kerjanya muncul di sini.",
    },
    partsCount: (count) => `${count} bagian`,
  },
  workload: {
    matrixTitle: "Beban tiap anggota",
    matrixIntro: "Satu baris per anggota, satu kolom per minggu. Angka di kotak adalah Skor Beban (persen dari waktu luang yang terpakai). Makin merah, makin berat.",
    member: "Anggota",
    today: "Hari ini",
    week: (date) => `Mg ${date}`,
    legendTitle: "Arti warna",
    legend: {
      comfortable: "Lega (≤ 70)",
      busy: "Padat (71–100)",
      overload: "Overload (> 100)",
      none: "Waktu luang belum diisi",
      hidden: "Tidak dibagikan",
    },
    scoreHelp: "Skor 70 berarti 70% waktu luang minggu itu sudah terisi tugas. Di atas 100 berarti tugasnya melebihi waktu luang.",
    medianRow: "Nilai tengah kelompok",
    hiddenCell: "Tertutup",
    noneCell: "—",
    weekdays: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
    calendarHelp: "Tiap kotak satu hari. Warna mengikuti Skor Beban hari itu; kotak garis putus-putus adalah hari libur.",
  },
  steps: {
    social: {
      title: "Cara memulai bersama teman",
      intro: "Empat langkah, cukup sekali. Centang hijau berarti langkah itu sudah beres.",
      items: [
        { title: "Tambah teman", body: "Pilih dari daftar pengguna atau cari username. Mereka perlu menerima permintaanmu.", done: "Sudah punya teman" },
        { title: "Buat kelompok", body: "Beri nama, misalnya nama mata kuliah. Kamu jadi pemiliknya.", done: "Kelompok siap" },
        { title: "Undang anggota", body: "Buka kelompok → Anggota → undang teman atau bagikan tautan.", done: "Ada anggota lain" },
        { title: "Bagi tugas & jaga streak", body: "Buka tab Tugas, buat tugas, lalu tiap orang mengambil bagiannya. Kerjakan 30 menit sehari agar streak kelompok menyala.", done: "Berjalan" },
      ],
      next: "Langkah berikutnya",
    },
    tasks: {
      title: "Cara kerja Tugas Kelompok",
      items: [
        { title: "1. Buat tugas", body: "Tulis tugasnya dan bagi jadi beberapa bagian, atau biarkan AI memecahnya dari file." },
        { title: "2. Ambil bagian", body: "Tiap anggota memilih sendiri bagiannya. Bagian itu masuk ke daftar tugas pribadinya." },
        { title: "3. Cicil di planner", body: "Kerjakan dari halaman Hari ini seperti tugas biasa. Progresnya ikut ke sini otomatis." },
        { title: "4. Tandai selesai", body: "Saat selesai, kontribusinya langsung tercatat di Pembagian tugas, Kontribusi, dan Wrapped." },
      ],
    },
    claimNext: "Setelah diambil, bagian ini masuk ke Tugas pribadimu dan dijadwalkan otomatis. Tandai selesai di sana; kelompok langsung melihatnya.",
  },
  directory: {
    title: "Pilih dari daftar pengguna",
    intro: "Tidak perlu hafal username. Pilih orangnya lalu tekan Tambah.",
    filter: "Saring daftar",
    filterPlaceholder: "Ketik nama…",
    empty: "Semua pengguna lain sudah jadi temanmu atau sudah kamu ajak.",
    noMatch: "Tidak ada nama yang cocok di daftar ini.",
    more: "Tampilkan lebih banyak",
    loading: "Memuat…",
    add: "Tambah",
    accept: "Terima",
  },
  wrapped: {
    emptyTitle: "Belum ada yang bisa direkap",
    emptyBody: "Wrapped Bersama dibuat dari menit kerja anggota. Selama kontribusinya masih 0j 0m, Wrapped belum bisa dibuat atau dibagikan.",
    emptyHidden: (count) => `${count} anggota menyembunyikan menitnya, jadi menit mereka tidak ikut dihitung.`,
    emptyAction: "Mulai berkontribusi",
    oldEmpty: "Rekap ini kosong (0j 0m), jadi tidak bisa dibagikan.",
  },
  live: "Diperbarui otomatis",
};

const en: SocialUxContent = {
  mentions: {
    button: "Tag",
    pickerTitle: "Tag members",
    all: "Everyone",
    allHint: "Every member gets a notification",
    allWord: "everyone",
    noOthers: "No other members to tag yet.",
    youWereTagged: "You were tagged",
    taggedAll: "Tagged everyone",
    hint: "Type @ or press Tag to mention a member. Tagged members are notified right away.",
  },
  share: {
    title: "Share progress",
    intro: "Send a short card to the chat. Only numbers are shared, never task names or notes.",
    todayLabel: "Today's contribution",
    streakLabel: "My personal streak",
    todayValue: (hours, sessions) => `${hours}${sessions ? ` · ${sessions} focus sessions` : ""}`,
    streakValue: (days) => `${days} days in a row`,
    todayEmpty: "No progress today yet. Mark one installment done or run a focus session, then share.",
    streakEmpty: "Your personal streak is still 0. Work at least 30 minutes today to start it.",
    send: "Share",
    sending: "Sharing…",
    preview: "What will be sent",
    privacy: "Task names, notes and your schedule are not sent.",
  },
  card: {
    today: "Today's progress",
    streak: "Personal streak",
    focus: "Focus session done",
    installment: "Installment done",
    finishedTask: "One task finished",
    sessions: (count) => `${count} focus sessions`,
    best: (days) => `Best ${days} days`,
    days: "days",
    noneYet: "No progress yet",
  },
  contribution: {
    title: "Member contribution",
    intro: "Who did what in the last 7 days. Minutes come from installments and focus sessions marked done.",
    week: "Last 7 days",
    columns: { member: "Member", minutes: "Time worked", days: "Active days", parts: "Task parts" },
    daysValue: (days, of) => `${days}/${of} days`,
    partsValue: (done, held) => (held ? `${done}/${held} done` : "—"),
    hidden: "Hidden",
    hiddenNote: "“Hidden” means the member chose not to share their minutes. Their active days still count for the streak.",
    empty: {
      title: "No contribution this week yet",
      body: "Contribution shows up here as soon as someone marks an installment done, finishes a focus session or marks a task done.",
      action: "Start from Today",
    },
    legend: { done: "Done", held: "In progress" },
    top: (name) => `Most active this week: ${name}`,
  },
  shares: {
    title: "Task split",
    intro: "How many hours of group work each member holds, and how much is done.",
    doneLabel: "Done",
    leftLabel: "Not done",
    openLabel: (hours) => `${hours} not taken by anyone`,
    of: (done, held) => `${done} of ${held}`,
    percent: (value) => `${value}% done`,
    nothing: "No part taken yet",
    empty: {
      title: "No part taken yet",
      body: "Once members press “Take this part”, their share of the work shows up here.",
    },
    partsCount: (count) => `${count} ${count === 1 ? "part" : "parts"}`,
  },
  workload: {
    matrixTitle: "Each member's load",
    matrixIntro: "One row per member, one column per week. The number is the Workload Score (percent of free time used). The redder, the heavier.",
    member: "Member",
    today: "Today",
    week: (date) => `Wk ${date}`,
    legendTitle: "Colours",
    legend: {
      comfortable: "Comfortable (≤ 70)",
      busy: "Busy (71–100)",
      overload: "Overload (> 100)",
      none: "Free time not set",
      hidden: "Not shared",
    },
    scoreHelp: "A score of 70 means 70% of that week's free time is filled with tasks. Above 100 means more work than free time.",
    medianRow: "Group median",
    hiddenCell: "Hidden",
    noneCell: "—",
    weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    calendarHelp: "Each square is one day, coloured by that day's score; dashed squares are days off.",
  },
  steps: {
    social: {
      title: "Getting started with friends",
      intro: "Four steps, once. A green tick means that step is done.",
      items: [
        { title: "Add friends", body: "Pick from the list of users or search a username. They need to accept.", done: "You have friends" },
        { title: "Create a group", body: "Name it, for example after a course. You become its owner.", done: "Group ready" },
        { title: "Invite members", body: "Open the group → Members → invite friends or share a link.", done: "Others joined" },
        { title: "Split tasks & keep the streak", body: "Open the Tasks tab, create a task, and everyone takes a part. Work 30 minutes a day to keep the group streak lit.", done: "Running" },
      ],
      next: "Next step",
    },
    tasks: {
      title: "How group tasks work",
      items: [
        { title: "1. Create a task", body: "Write the task and split it into parts, or let the AI split it from a file." },
        { title: "2. Take a part", body: "Each member picks their own part. It lands in their personal task list." },
        { title: "3. Work in the planner", body: "Work on it from Today like any task. Progress flows here by itself." },
        { title: "4. Mark it done", body: "When finished, the contribution shows up right away in Task split, Contribution and Wrapped." },
      ],
    },
    claimNext: "Once taken, this part goes to your personal Tasks and is scheduled for you. Mark it done there; the group sees it right away.",
  },
  directory: {
    title: "Pick from the list of users",
    intro: "No need to know usernames. Pick a person and press Add.",
    filter: "Filter the list",
    filterPlaceholder: "Type a name…",
    empty: "Every other user is already your friend or has your request.",
    noMatch: "No matching name in this list.",
    more: "Show more",
    loading: "Loading…",
    add: "Add",
    accept: "Accept",
  },
  wrapped: {
    emptyTitle: "Nothing to recap yet",
    emptyBody: "Shared Wrapped is made from members' worked minutes. While the contribution is 0h 0m, it cannot be made or shared.",
    emptyHidden: (count) => `${count} ${count === 1 ? "member keeps" : "members keep"} their minutes hidden, so those minutes are not counted.`,
    emptyAction: "Start contributing",
    oldEmpty: "This recap is empty (0h 0m), so it cannot be shared.",
  },
  live: "Updates automatically",
};

export const socialUxContent: Record<Language, SocialUxContent> = { id, en };
