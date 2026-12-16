import type { Language } from "@/lib/preferences";
import type { CircleStatus, GroupDayState, MemberDayState } from "./domain/circle";
import type { SharingLevel } from "./domain/group";
import type { NotificationKind } from "@/lib/supabase/database.types";
import { groupTaskContent } from "./task-content";

/**
 * Words for the social side: friends, groups, chat, the group streak,
 * Senggol Teman, Peta Beban and Wrapped Bersama. Calm and friendly; a nudge
 * or a workload note never blames anyone.
 */

type Names = (names: string) => string;

export interface SocialContent {
  nav: string;
  title: string;
  emphasis: string;
  intro: string;
  demoNote: string;
  you: string;
  someone: string;
  states: {
    loading: string;
    unavailable: { title: string; body: string };
    loadFailed: { title: string; body: string };
    notFound: { title: string; body: string; back: string };
  };
  kinds: { personalTitle: string; personalBody: (days: number) => string; personalLink: string; groupTitle: string; groupBody: string };
  rules: { title: string; items: string[] };
  home: {
    incomingTitle: string;
    groupsTitle: string;
    createGroup: string;
    groupsEmpty: { title: string; body: string };
    members: (count: number) => string;
    roleOwner: string;
    open: string;
  };
  status: Record<CircleStatus | "solo", string>;
  streakDays: (count: number) => string;
  doneCount: (done: number, total: number) => string;
  invitations: {
    from: (inviter: string, group: string) => string;
    members: (count: number) => string;
    expires: (date: string) => string;
    accept: string;
    decline: string;
    accepted: string;
    declined: string;
    sharingLabel: string;
  };
  friends: {
    title: string;
    intro: string;
    myUsername: (username: string) => string;
    searchLabel: string;
    searchPlaceholder: string;
    searchHint: string;
    searching: string;
    noResults: string;
    add: string;
    requested: string;
    sent: (name: string) => string;
    acceptedNow: (name: string) => string;
    incomingTitle: string;
    outgoingTitle: string;
    accept: string;
    decline: string;
    cancel: string;
    remove: string;
    removeConfirm: (name: string) => string;
    removed: string;
    empty: { title: string; body: string };
    demoHint: string;
  };
  create: {
    title: string;
    intro: string;
    nameLabel: string;
    namePlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    submit: string;
    submitting: string;
    created: string;
  };
  group: {
    back: string;
    tabs: { overview: string; tasks: string; chat: string; streak: string; workload: string; members: string; wrapped: string; settings: string };
    tabsLabel: string;
    soloTitle: string;
    soloBody: string;
    inviteCta: string;
    latestAnnouncement: string;
    noAnnouncement: string;
    openChat: string;
    myToday: { done: string; pending: string; rest: string; action: string };
  };
  streak: {
    unit: string;
    best: (count: number) => string;
    started: (date: string) => string;
    repairs: (count: number) => string;
    statusLine: Record<CircleStatus, string>;
    waitingFor: Names;
    todayTitle: string;
    todayIntro: string;
    memberState: Record<MemberDayState, string>;
    minutes: (minutes: string) => string;
    privateMinutes: string;
    nudge: string;
    nudging: string;
    nudgeSent: (name: string) => string;
    nudgeBlocked: Record<"done" | "resting" | "already" | "daily_limit" | "self", string>;
    nudgesLeft: (left: number) => string;
    calendarTitle: string;
    calendarIntro: string;
    groupRow: string;
    dayStates: Record<GroupDayState, string>;
    memberDayStates: Record<MemberDayState, string>;
    legend: string;
    repairTitle: string;
    repairBody: (date: string, left: number) => string;
    repairAction: string;
    repaired: string;
    brokenTitle: string;
    brokenBody: string;
    milestonesTitle: string;
    milestone: (days: number) => string;
    nextMilestone: (left: number, days: number) => string;
    allMilestones: string;
    historyTitle: string;
    historyEmpty: string;
    pastRun: (days: number, from: string, to: string) => string;
    nudgeHistoryTitle: string;
    nudgeHistoryEmpty: string;
    nudgeSentRow: (name: string) => string;
    nudgeReceivedRow: (name: string) => string;
  };
  chat: {
    title: string;
    intro: string;
    placeholder: string;
    send: string;
    sending: string;
    announcement: string;
    announcementHint: string;
    reply: string;
    replyingTo: (name: string) => string;
    cancelReply: string;
    react: string;
    loadOlder: string;
    loadingOlder: string;
    empty: string;
    live: string;
    offline: string;
    shareTitle: string;
    shareToday: string;
    shareStreak: string;
    shareNote: string;
    shared: string;
    deletedMessage: string;
    progress: {
      focus: (minutes: string, finished: boolean) => string;
      installment: (minutes: string, finished: boolean) => string;
      summary: (minutes: string, sessions: number) => string;
      achievement: (days: number, best: number) => string;
      label: string;
    };
    system: {
      created: (name: string) => string;
      joined: (name: string) => string;
      left: (name: string) => string;
      day_complete: (date: string) => string;
      repaired: (name: string, date: string) => string;
    };
    announcementLabel: string;
    reactionsLabel: (emoji: string, names: string) => string;
  };
  workload: {
    title: string;
    intro: string;
    mineTitle: string;
    mineIntro: string;
    mySharing: (level: string) => string;
    changeSharing: string;
    groupTitle: string;
    groupIntro: string;
    weekOf: (date: string) => string;
    buckets: { comfortable: string; busy: string; overload: string; noCapacity: string; hidden: string };
    median: (score: number) => string;
    noMedian: string;
    membersTitle: string;
    hidden: string;
    unavailable: string;
    noCapacity: string;
    today: string;
    overflow: (hours: string) => string;
    load: (load: string, capacity: string) => string;
    level: Record<SharingLevel, { name: string; body: string }>;
    insights: {
      overload: (names: string, week: string) => string;
      uneven: (week: string) => string;
      all_comfortable: string;
      hidden: (count: number) => string;
      no_capacity: (names: string) => string;
      nothing_shared: string;
    };
    readOnly: string;
    calendarTitle: string;
  };
  members: {
    title: string;
    intro: string;
    owner: string;
    member: string;
    joined: (date: string) => string;
    sharing: (level: string) => string;
    makeOwner: string;
    makeMember: string;
    remove: string;
    removeConfirm: (name: string) => string;
    roleChanged: string;
    removed: string;
    inviteTitle: string;
    inviteIntro: string;
    inviteNoFriends: string;
    invite: string;
    invited: (name: string) => string;
    linkTitle: string;
    linkIntro: string;
    createLink: string;
    linkReady: string;
    copy: string;
    copied: string;
    linkOnce: string;
    pendingTitle: string;
    pendingEmpty: string;
    pendingFriend: (name: string, inviter: string) => string;
    pendingLink: (uses: number) => string;
    expires: (date: string) => string;
    revoke: string;
    revoked: string;
    full: string;
  };
  wrapped: {
    title: string;
    intro: string;
    from: string;
    to: string;
    create: string;
    creating: string;
    created: string;
    presets: { week: string; month: string; quarter: string };
    savedTitle: string;
    savedEmpty: string;
    by: (name: string, date: string) => string;
    view: string;
    remove: string;
    removed: string;
    story: {
      kicker: string;
      range: (from: string, to: string) => string;
      hoursLabel: string;
      keptDays: (kept: number, total: number) => string;
      longestRun: string;
      sessions: string;
      installments: string;
      activeDays: string;
      repaired: (count: number) => string;
      milestones: string;
      noMilestones: string;
      bestDay: (date: string, count: number) => string;
      membersTitle: string;
      memberDays: (days: number) => string;
      memberHidden: string;
      hiddenNote: (count: number) => string;
      workloadTitle: string;
      workloadNone: string;
      footer: string;
      persona: string;
    };
    download: string;
    share: string;
    shareText: (group: string, hours: string, kept: number) => string;
    fileName: string;
    preparing: string;
    imageFailed: string;
  };
  settings: {
    title: string;
    sharingTitle: string;
    sharingIntro: string;
    autoShareTitle: string;
    autoShareBody: string;
    save: string;
    saved: string;
    groupTitle: string;
    nameLabel: string;
    descriptionLabel: string;
    rename: string;
    renamed: string;
    ownerOnly: string;
    leaveTitle: string;
    leaveBody: string;
    leaveLastOwner: string;
    leave: string;
    leaveConfirm: string;
    left: string;
    deleteTitle: string;
    deleteBody: string;
    delete: string;
    deleteConfirm: string;
    deleted: string;
  };
  invite: {
    title: string;
    intro: (inviter: string, group: string) => string;
    members: (count: number) => string;
    join: string;
    joining: string;
    joined: string;
    states: Record<"member" | "revoked" | "expired" | "missing", { title: string; body: string }>;
    openGroup: string;
    privacy: string;
  };
  notifications: {
    title: string;
    open: (count: number) => string;
    empty: string;
    markAll: string;
    seeSettings: string;
    remove: (text: string) => string;
    removeRead: string;
    removeAll: string;
    removeAllConfirm: string;
    removeAllYes: string;
    cancel: string;
    removed: (count: number) => string;
    removeFailed: string;
    kinds: Record<
      NotificationKind,
      (actor: string, group: string, extra: { count: number; preview: string; event?: string; title?: string; part?: string }) => string
    >;
    loadFailed: string;
  };
  preferences: {
    title: string;
    intro: string;
    items: Record<"friendRequests" | "invitations" | "chat" | "progress" | "streak" | "nudges" | "tasks", string>;
    save: string;
    saved: string;
    usernameTitle: string;
    usernameIntro: string;
    usernameSave: string;
    usernameSaved: string;
    usernameDemo: string;
  };
  today: {
    title: string;
    link: string;
    none: string;
    start: string;
    pendingInvites: (count: number) => string;
    waitingOn: (count: number) => string;
  };
  nudgeMessages: string[];
  errors: Record<string, string>;
}

const id: SocialContent = {
  nav: "Streak bersama",
  title: "Streak",
  emphasis: "bersama",
  intro: "Belajar bareng teman sungguhan: kelompok, obrolan, streak bersama dan peta beban yang hanya berisi apa yang kalian pilih untuk dibagikan.",
  demoNote: "Akun demo: Alya, Raka dan Nadia adalah tiga akun sungguhan. Masuk sebagai akun lain di jendela privat untuk mencoba alur dua orang.",
  you: "Kamu",
  someone: "Seseorang",
  states: {
    loading: "Memuat streak bersama",
    unavailable: {
      title: "Fitur sosial belum aktif",
      body: "Tabel kolaborasi belum ada di database. Jalankan migrasi 20261214000000_collaboration.sql di Supabase, lalu muat ulang.",
    },
    loadFailed: { title: "Data sosial belum termuat", body: "Periksa koneksimu, lalu muat ulang halaman." },
    notFound: {
      title: "Kelompok tidak ditemukan",
      body: "Kelompok ini tidak ada, atau kamu bukan anggotanya.",
      back: "Kembali ke streak bersama",
    },
  },
  kinds: {
    personalTitle: "Streak pribadi",
    personalBody: (days) => `${days} hari. Hanya dari cicilanmu sendiri, dan tidak berubah karena kelompok.`,
    personalLink: "Lihat di Statistik",
    groupTitle: "Streak kelompok",
    groupBody: "Satu hitungan per kelompok. Bertambah saat setiap anggota berkontribusi sendiri di hari yang sama.",
  },
  rules: {
    title: "Aturan streak kelompok",
    items: [
      "Kontribusi harian: minimal 30 menit sesi fokus atau cicilan yang tercatat hari itu.",
      "Setiap anggota dinilai dari kontribusinya sendiri. Kerja satu orang tidak menggantikan yang lain.",
      "Hari libur seseorang (di luar hari kerjanya) tidak memutus streak.",
      "Satu anggota melewatkan hari kerja: streak mulai dari nol, kecuali kelompok memakai penyelamat.",
      "Setiap kelompok mulai dengan 1 penyelamat dan mendapat 1 lagi setiap 7 hari terjaga (maks. 2).",
      "Senggol Teman: 1 per teman per hari, 3 per hari, hanya untuk yang belum mencicil.",
    ],
  },
  home: {
    incomingTitle: "Untukmu",
    groupsTitle: "Kelompok",
    createGroup: "Buat kelompok",
    groupsEmpty: {
      title: "Belum ada kelompok",
      body: "Buat kelompok, lalu undang teman lewat username atau tautan undangan.",
    },
    members: (count) => `${count} anggota`,
    roleOwner: "Pemilik",
    open: "Buka",
  },
  status: {
    kept: "Terjaga hari ini",
    at_risk: "Berisiko",
    resting: "Hari libur",
    broken: "Terputus",
    starting: "Baru mulai",
    solo: "Menunggu anggota",
  },
  streakDays: (count) => `${count} hari`,
  doneCount: (done, total) => `${done} dari ${total} sudah berkontribusi hari ini`,
  invitations: {
    from: (inviter, group) => `${inviter} mengajakmu ke “${group}”`,
    members: (count) => `${count} anggota`,
    expires: (date) => `Berlaku sampai ${date}`,
    accept: "Gabung",
    decline: "Tolak",
    accepted: "Kamu bergabung dengan kelompok.",
    declined: "Undangan ditolak.",
    sharingLabel: "Peta Beban yang kamu bagikan",
  },
  friends: {
    title: "Teman",
    intro: "Cari teman dengan username mereka. Teman bisa kamu undang ke kelompok.",
    myUsername: (username) => `Username kamu: @${username}`,
    searchLabel: "Cari username",
    searchPlaceholder: "contoh: raka_demo",
    searchHint: "Minimal 2 huruf. Huruf kecil, angka dan garis bawah.",
    searching: "Mencari…",
    noResults: "Tidak ada username yang cocok.",
    add: "Tambah",
    requested: "Terkirim",
    sent: (name) => `Permintaan pertemanan terkirim ke ${name}.`,
    acceptedNow: (name) => `${name} sudah memintamu lebih dulu. Kalian sekarang berteman.`,
    incomingTitle: "Permintaan pertemanan",
    outgoingTitle: "Menunggu jawaban",
    accept: "Terima",
    decline: "Tolak",
    cancel: "Batalkan",
    remove: "Hapus teman",
    removeConfirm: (name) => `Hapus ${name} dari teman? Kalian tetap di kelompok yang sama sampai salah satu keluar.`,
    removed: "Teman dihapus.",
    empty: { title: "Belum ada teman", body: "Cari username teman sekelasmu di atas." },
    demoHint: "Coba cari: alya_demo, raka_demo, nadia_demo.",
  },
  create: {
    title: "Buat kelompok",
    intro: "Kamu menjadi pemilik. Setelah dibuat, kamu langsung dibawa ke tab Anggota untuk mengundang teman, lalu bisa membagi tugas di tab Tugas.",
    nameLabel: "Nama kelompok",
    namePlaceholder: "Contoh: Kelompok Basis Data",
    descriptionLabel: "Deskripsi (opsional)",
    descriptionPlaceholder: "Tujuan kelompok, misalnya laporan akhir semester.",
    submit: "Buat kelompok",
    submitting: "Membuat…",
    created: "Kelompok dibuat. Sekarang undang teman.",
  },
  group: {
    back: "Semua kelompok",
    tabs: {
      overview: "Ringkasan",
      tasks: "Tugas",
      chat: "Obrolan",
      streak: "Streak",
      workload: "Peta Beban",
      members: "Anggota",
      wrapped: "Wrapped",
      settings: "Pengaturan",
    },
    tabsLabel: "Bagian kelompok",
    soloTitle: "Streak mulai saat ada anggota kedua",
    soloBody: "Undang teman lewat username atau tautan. Streak kelompok dihitung sejak hari anggota kedua bergabung.",
    inviteCta: "Undang anggota",
    latestAnnouncement: "Pengumuman terbaru",
    noAnnouncement: "Belum ada pengumuman.",
    openChat: "Buka obrolan",
    myToday: {
      done: "Kontribusimu hari ini sudah tercatat.",
      pending: "Kamu belum berkontribusi hari ini. Satu sesi 30 menit sudah cukup.",
      rest: "Hari ini hari liburmu.",
      action: "Buka Hari ini",
    },
  },
  streak: {
    unit: "hari bersama",
    best: (count) => `Rekor: ${count} hari`,
    started: (date) => `Mulai ${date}`,
    repairs: (count) => `${count} penyelamat`,
    statusLine: {
      kept: "Semua anggota sudah berkontribusi. Streak aman hari ini!",
      at_risk: "Streak masih menyala, tapi belum semua anggota berkontribusi hari ini.",
      resting: "Hari libur untuk semua. Streak berhenti sejenak, tidak putus.",
      broken: "Streak terputus. Mulai lagi hari ini, atau pakai penyelamat.",
      starting: "Hari pertama dihitung saat semua anggota berkontribusi.",
    },
    waitingFor: (names) => `Menunggu ${names}`,
    todayTitle: "Hari ini",
    todayIntro: "Kontribusi setiap anggota, dari sesi fokus dan cicilan mereka sendiri.",
    memberState: {
      active: "Sudah berkontribusi",
      pending: "Belum berkontribusi",
      rest: "Hari libur",
      missed: "Terlewat",
      away: "Belum bergabung",
    },
    minutes: (minutes) => minutes,
    privateMinutes: "menit tidak dibagikan",
    nudge: "Senggol",
    nudging: "Menyenggol…",
    nudgeSent: (name) => `Senggolan terkirim ke ${name}.`,
    nudgeBlocked: {
      done: "Sudah berkontribusi",
      resting: "Sedang libur",
      already: "Sudah disenggol hari ini",
      daily_limit: "Jatah senggol habis",
      self: "",
    },
    nudgesLeft: (left) => (left > 0 ? `Sisa ${left} senggolan hari ini` : "Jatah senggolan hari ini habis. Besok bisa lagi."),
    calendarTitle: "14 hari terakhir",
    calendarIntro: "Satu baris per anggota, baris terakhir untuk kelompok.",
    groupRow: "Kelompok",
    dayStates: {
      kept: "terjaga",
      rest: "libur bersama",
      missed: "terputus",
      repaired: "diselamatkan",
      pending: "hari ini, belum lengkap",
    },
    memberDayStates: {
      active: "berkontribusi",
      pending: "belum",
      rest: "libur",
      missed: "terlewat",
      away: "belum bergabung",
    },
    legend: "Hijau: berkontribusi. Garis putus-putus: libur. Abu: terlewat. Bergaris kuning: hari ini.",
    repairTitle: "Pakai penyelamat streak?",
    repairBody: (date, left) => `${date} terlewat. Penyelamat menjembatani hari itu supaya streak tidak putus. Tersedia ${left}.`,
    repairAction: "Pakai penyelamat",
    repaired: "Streak diselamatkan. Lanjutkan hari ini!",
    brokenTitle: "Tidak apa-apa, mulai lagi",
    brokenBody: "Satu kontribusi dari setiap anggota hari ini memulai hitungan baru.",
    milestonesTitle: "Pencapaian bersama",
    milestone: (days) => `${days} hari`,
    nextMilestone: (left, days) => `${left} hari lagi menuju lencana ${days} hari`,
    allMilestones: "Semua lencana bersama sudah terkumpul.",
    historyTitle: "Riwayat streak",
    historyEmpty: "Belum pernah putus. Pertahankan!",
    pastRun: (days, from, to) => `${days} hari · ${from} sampai ${to}`,
    nudgeHistoryTitle: "Riwayat senggolan",
    nudgeHistoryEmpty: "Belum ada senggolan dua minggu terakhir.",
    nudgeSentRow: (name) => `Kamu → ${name}`,
    nudgeReceivedRow: (name) => `${name} → kamu`,
  },
  chat: {
    title: "Obrolan",
    intro: "Pesan langsung terkirim ke semua anggota.",
    placeholder: "Tulis pesan…",
    send: "Kirim",
    sending: "Mengirim…",
    announcement: "Kirim sebagai pengumuman",
    announcementHint: "Hanya pemilik yang bisa membuat pengumuman.",
    reply: "Balas",
    replyingTo: (name) => `Membalas ${name}`,
    cancelReply: "Batal membalas",
    react: "Beri reaksi",
    loadOlder: "Muat pesan lama",
    loadingOlder: "Memuat…",
    empty: "Belum ada pesan. Sapa kelompokmu!",
    live: "Tersambung",
    offline: "Menyambung ulang…",
    shareTitle: "Bagikan progres",
    shareToday: "Kontribusi hari ini",
    shareStreak: "Streak pribadiku",
    shareNote: "Hanya angka yang dibagikan, tanpa nama tugas atau catatan.",
    shared: "Kartu progres dibagikan.",
    deletedMessage: "Pesan tidak tersedia",
    progress: {
      focus: (minutes, finished) => `Menyelesaikan sesi fokus ${minutes}${finished ? " dan menuntaskan satu tugas" : ""}`,
      installment: (minutes, finished) => `Mencicil ${minutes}${finished ? " dan menuntaskan satu tugas" : ""}`,
      summary: (minutes, sessions) => `Hari ini: ${minutes}${sessions ? ` · ${sessions} sesi fokus` : ""}`,
      achievement: (days, best) => `Streak pribadi ${days} hari (rekor ${best})`,
      label: "Kartu progres",
    },
    system: {
      created: (name) => `${name} membuat kelompok`,
      joined: (name) => `${name} bergabung`,
      left: (name) => `${name} keluar dari kelompok`,
      day_complete: (date) => `Semua anggota berkontribusi ${date}. Streak bertambah!`,
      repaired: (name, date) => `${name} memakai penyelamat untuk ${date}`,
    },
    announcementLabel: "Pengumuman",
    reactionsLabel: (emoji, names) => `${emoji} dari ${names}`,
  },
  workload: {
    title: "Peta Beban",
    intro: "Skor Beban setiap anggota dihitung dari jadwalnya sendiri dengan rumus yang sama seperti di halaman pribadi. Peta kelompok hanya menjajarkan hasilnya.",
    mineTitle: "Peta Beban pribadimu",
    mineIntro: "Selalu lengkap untukmu, apa pun yang kamu bagikan.",
    mySharing: (level) => `Yang dilihat kelompok: ${level}`,
    changeSharing: "Ubah di Pengaturan",
    groupTitle: "Sebaran beban kelompok",
    groupIntro: "Setiap anggota dihitung per nama. Rata-rata tidak pernah ditampilkan sendirian, supaya yang kelebihan beban tidak tertutup.",
    weekOf: (date) => `Minggu ${date}`,
    buckets: { comfortable: "Lega", busy: "Padat", overload: "Overload", noCapacity: "Waktu luang belum diisi", hidden: "Belum dibagikan" },
    median: (score) => `Nilai tengah ${score}`,
    noMedian: "Belum ada skor",
    membersTitle: "Per anggota",
    hidden: "Belum dibagikan",
    unavailable: "Tidak dapat dibaca saat ini",
    noCapacity: "Waktu luang belum diisi",
    today: "Hari ini",
    overflow: (hours) => `${hours} belum muat di jadwal`,
    load: (load, capacity) => `${load} dari ${capacity}`,
    level: {
      private: { name: "Privat", body: "Kelompok melihat “Belum dibagikan”. Kontribusi harian tetap dihitung untuk streak." },
      basic: { name: "Dasar", body: "Skor Beban dan status (Lega, Padat, Overload) hari ini dan empat minggu ke depan." },
      detailed: {
        name: "Rinci",
        body: "Ditambah peta harian empat minggu, jam terjadwal dibanding waktu luang, dan beban yang belum muat. Tanpa nama tugas.",
      },
    },
    insights: {
      overload: (names, week) => `${names} overload pada minggu ${week}. Mungkin perlu bantuan atau penyesuaian.`,
      uneven: (week) => `Beban minggu ${week} tidak merata: ada yang lega, ada yang overload.`,
      all_comfortable: "Semua yang berbagi masih lega empat minggu ke depan.",
      hidden: (count) => `${count} anggota belum membagikan Peta Beban.`,
      no_capacity: (names) => `${names} belum mengisi waktu luang, jadi skornya belum bisa dihitung.`,
      nothing_shared: "Belum ada anggota yang membagikan Peta Beban.",
    },
    readOnly: "Peta kelompok hanya untuk dilihat. Jadwal pribadi siapa pun tidak pernah diubah dari sini.",
    calendarTitle: "Peta harian (rinci)",
  },
  members: {
    title: "Anggota",
    intro: "Pemilik mengatur peran, membuat tautan undangan dan mengeluarkan anggota.",
    owner: "Pemilik",
    member: "Anggota",
    joined: (date) => `Bergabung ${date}`,
    sharing: (level) => `Peta Beban: ${level}`,
    makeOwner: "Jadikan pemilik",
    makeMember: "Jadikan anggota",
    remove: "Keluarkan",
    removeConfirm: (name) => `Keluarkan ${name} dari kelompok?`,
    roleChanged: "Peran diubah.",
    removed: "Anggota dikeluarkan.",
    inviteTitle: "Undang teman",
    inviteIntro: "Teman yang sudah punya akun langsung menerima undangan di aplikasinya. Setelah mereka menerima, namanya muncul di daftar anggota dan streak bersama mulai dihitung.",
    inviteNoFriends: "Semua temanmu sudah di sini atau sudah diundang. Tambah teman dari halaman streak bersama.",
    invite: "Undang",
    invited: (name) => `Undangan terkirim ke ${name}.`,
    linkTitle: "Tautan undangan",
    linkIntro: "Untuk teman yang belum punya akun: mereka daftar atau masuk dulu, lalu bergabung. Berlaku 7 hari.",
    createLink: "Buat tautan",
    linkReady: "Tautan dibuat.",
    copy: "Salin",
    copied: "Tautan disalin.",
    linkOnce: "Salin sekarang: tautan ini hanya ditampilkan sekali.",
    pendingTitle: "Undangan terbuka",
    pendingEmpty: "Tidak ada undangan terbuka.",
    pendingFriend: (name, inviter) => `${name} · diundang ${inviter}`,
    pendingLink: (uses) => `Tautan · dipakai ${uses} kali`,
    expires: (date) => `sampai ${date}`,
    revoke: "Cabut",
    revoked: "Undangan dicabut.",
    full: "Kelompok penuh (12 orang).",
  },
  wrapped: {
    title: "Wrapped Bersama",
    intro: "Rangkuman perjalanan kelompok untuk rentang tanggal pilihanmu, dari data yang benar-benar tercatat. Disimpan sebagai snapshot agar semua anggota melihat angka yang sama.",
    from: "Dari",
    to: "Sampai",
    create: "Buat Wrapped",
    creating: "Menyusun…",
    created: "Wrapped kelompok disimpan.",
    presets: { week: "7 hari", month: "30 hari", quarter: "90 hari" },
    savedTitle: "Wrapped tersimpan",
    savedEmpty: "Belum ada Wrapped. Buat yang pertama!",
    by: (name, date) => `Dibuat ${name} · ${date}`,
    view: "Lihat",
    remove: "Hapus",
    removed: "Wrapped dihapus.",
    story: {
      kicker: "Wrapped Bersama",
      range: (from, to) => `${from} – ${to}`,
      hoursLabel: "Waktu fokus bersama",
      keptDays: (kept, total) => `${kept} dari ${total} hari terjaga`,
      longestRun: "Rangkaian terpanjang",
      sessions: "Sesi fokus",
      installments: "Cicilan",
      activeDays: "Hari aktif",
      repaired: (count) => `${count} hari diselamatkan`,
      milestones: "Lencana diraih",
      noMilestones: "Belum ada lencana di rentang ini",
      bestDay: (date, count) => `Hari terbaik: ${date} (${count} orang)`,
      membersTitle: "Kontribusi anggota",
      memberDays: (days) => `${days} hari berkontribusi`,
      memberHidden: "menit tidak dibagikan",
      hiddenNote: (count) => `${count} anggota memilih privat: menitnya tidak masuk total.`,
      workloadTitle: "Sebaran beban saat dibuat",
      workloadNone: "Belum ada yang membagikan Peta Beban.",
      footer: "Dicicil bareng di CitiCho",
      persona: "Kelompok",
    },
    download: "Unduh gambar",
    share: "Bagikan",
    shareText: (group, hours, kept) => `${group} mencicil ${hours} bersama dan menjaga streak ${kept} hari di CitiCho!`,
    fileName: "citicho-wrapped-bersama.png",
    preparing: "Menyiapkan gambar…",
    imageFailed: "Gambar belum bisa dibuat di perangkat ini.",
  },
  settings: {
    title: "Pengaturan kelompok",
    sharingTitle: "Yang kamu bagikan",
    sharingIntro: "Berlaku hanya untuk kelompok ini. Nama tugas, catatan dan jadwal pribadimu tidak pernah dibagikan.",
    autoShareTitle: "Bagikan progres otomatis",
    autoShareBody: "Setelah sesi fokus atau cicilan, kirim kartu progres (jenis kerja dan menitnya) ke obrolan ini. Mati secara bawaan.",
    save: "Simpan",
    saved: "Pengaturan disimpan.",
    groupTitle: "Nama dan deskripsi",
    nameLabel: "Nama kelompok",
    descriptionLabel: "Deskripsi",
    rename: "Simpan perubahan",
    renamed: "Kelompok diperbarui.",
    ownerOnly: "Hanya pemilik yang bisa mengubah ini.",
    leaveTitle: "Keluar dari kelompok",
    leaveBody: "Streak pribadimu tidak berubah. Kontribusimu yang lalu tetap ada di riwayat kelompok.",
    leaveLastOwner: "Kamu pemilik terakhir. Jadikan anggota lain pemilik dulu di tab Anggota.",
    leave: "Keluar",
    leaveConfirm: "Keluar dari kelompok ini?",
    left: "Kamu keluar dari kelompok.",
    deleteTitle: "Hapus kelompok",
    deleteBody: "Obrolan, streak dan Wrapped kelompok ikut terhapus untuk semua anggota. Data pribadi siapa pun tidak tersentuh.",
    delete: "Hapus kelompok",
    deleteConfirm: "Hapus kelompok ini untuk semua anggota?",
    deleted: "Kelompok dihapus.",
  },
  invite: {
    title: "Undangan kelompok",
    intro: (inviter, group) => `${inviter || "Seseorang"} mengajakmu ke “${group}”.`,
    members: (count) => `${count} anggota saat ini`,
    join: "Gabung kelompok",
    joining: "Bergabung…",
    joined: "Kamu bergabung!",
    states: {
      member: { title: "Kamu sudah anggota", body: "Buka kelompoknya untuk melanjutkan." },
      revoked: { title: "Undangan sudah dicabut", body: "Minta tautan baru ke pemilik kelompok." },
      expired: { title: "Undangan kedaluwarsa", body: "Tautan berlaku 7 hari. Minta tautan baru ke pemilik kelompok." },
      missing: { title: "Undangan tidak ditemukan", body: "Periksa lagi tautannya, atau minta tautan baru." },
    },
    openGroup: "Buka kelompok",
    privacy: "Bergabung tidak membagikan tugas atau jadwalmu. Pilih sendiri seberapa banyak Peta Beban yang terlihat.",
  },
  notifications: {
    title: "Notifikasi",
    open: (count) => (count ? `Notifikasi, ${count} belum dibaca` : "Notifikasi"),
    empty: "Belum ada notifikasi.",
    markAll: "Tandai semua dibaca",
    seeSettings: "Atur notifikasi",
    remove: (text) => `Hapus notifikasi: ${text}`,
    removeRead: "Hapus yang sudah dibaca",
    removeAll: "Hapus semua",
    removeAllConfirm: "Hapus semua notifikasi? Ini tidak bisa dibatalkan.",
    removeAllYes: "Ya, hapus semua",
    cancel: "Batal",
    removed: (count) => (count ? `${count} notifikasi dihapus.` : "Tidak ada notifikasi untuk dihapus."),
    removeFailed: "Notifikasi belum terhapus. Coba lagi.",
    kinds: {
      friend_request: (actor) => `${actor} ingin berteman`,
      friend_accepted: (actor) => `${actor} menerima permintaan pertemananmu`,
      group_invite: (actor, group) => `${actor} mengajakmu ke ${group}`,
      member_joined: (actor, group) => `${actor} bergabung dengan ${group}`,
      chat: (actor, group, extra) => (extra.count > 1 ? `${extra.count} pesan baru di ${group}` : `${actor} di ${group}: ${extra.preview}`),
      mention: (actor, group, extra) => `${actor} menandaimu di ${group}: ${extra.preview}`,
      announcement: (actor, group, extra) => `Pengumuman ${group}: ${extra.preview}`,
      progress: (actor, group) => `${actor} membagikan progres di ${group}`,
      nudge: (actor, group) => `${actor} menyenggolmu dari ${group}`,
      streak: (_actor, group) => `Semua anggota ${group} sudah berkontribusi hari ini!`,
      group_task: (actor, group, extra) => groupTaskContent.id.notification(extra.event ?? "", actor, group, extra.title ?? "", extra.part ?? ""),
    },
    loadFailed: "Notifikasi belum termuat.",
  },
  preferences: {
    title: "Notifikasi sosial",
    intro: "Pilih kabar yang ingin kamu terima. Pesan obrolan digabung menjadi satu notifikasi per kelompok.",
    items: {
      friendRequests: "Permintaan pertemanan",
      invitations: "Undangan dan anggota baru",
      chat: "Pesan obrolan dan pengumuman",
      progress: "Kartu progres teman",
      streak: "Streak kelompok terjaga",
      nudges: "Senggolan teman",
      tasks: groupTaskContent.id.preference,
    },
    save: "Simpan notifikasi",
    saved: "Preferensi notifikasi disimpan.",
    usernameTitle: "Username",
    usernameIntro: "Teman mencarimu dengan username ini.",
    usernameSave: "Simpan username",
    usernameSaved: "Username disimpan.",
    usernameDemo: "Username akun demo tidak bisa diubah.",
  },
  today: {
    title: "Streak bersama",
    link: "Buka streak bersama",
    none: "Ajak teman sekelas menjaga streak bersama.",
    start: "Mulai streak bersama",
    pendingInvites: (count) => `${count} undangan menunggu jawabanmu`,
    waitingOn: (count) => (count ? `menunggu ${count} anggota` : "semua sudah berkontribusi"),
  },
  nudgeMessages: [
    "Temanmu mengajakmu mencicil tugas hari ini!",
    "Jangan biarkan streak kita terputus. Yuk, lanjutkan progresmu!",
    "Satu cicilan kecil hari ini tetap berarti!",
    "Temanmu sedang produktif. Giliranmu untuk mencicil!",
    "30 menit saja sudah cukup untuk menjaga streak kita.",
    "Pelan-pelan juga sampai. Cicil sedikit, yuk!",
  ],
  errors: {
    invalid_input: "Periksa lagi isiannya.",
    invalid_username: "Username 3–20 karakter: huruf kecil, angka atau garis bawah.",
    required: "Wajib diisi.",
    too_long: "Terlalu panjang.",
    not_found: "Tidak ditemukan, atau sudah berubah. Muat ulang halaman.",
    forbidden: "Kamu tidak punya izin untuk ini.",
    duplicate: "Sudah ada. Tidak perlu dikirim lagi.",
    last_owner: "Kelompok butuh minimal satu pemilik. Jadikan anggota lain pemilik dulu.",
    group_full: "Kelompok penuh (12 orang).",
    too_many_groups: "Kamu sudah di 10 kelompok. Keluar dari satu dulu.",
    invite_not_found: "Undangan tidak ditemukan.",
    invite_used: "Undangan ini sudah dijawab.",
    invite_expired: "Undangan kedaluwarsa. Minta yang baru.",
    invite_revoked: "Undangan sudah dicabut.",
    not_member: "Kamu bukan anggota kelompok ini.",
    not_owner: "Hanya pemilik yang bisa melakukan ini.",
    nudge_done: "Temanmu sudah berkontribusi hari ini.",
    nudge_resting: "Temanmu sedang libur hari ini.",
    nudge_already: "Kamu sudah menyenggolnya hari ini.",
    nudge_daily_limit: "Jatah 3 senggolan hari ini sudah habis.",
    nudge_self: "Tidak bisa menyenggol diri sendiri.",
    nothing_to_repair: "Tidak ada hari yang bisa diselamatkan.",
    reply_elsewhere: "Pesan yang dibalas tidak ada di kelompok ini.",
    due_in_past: "Deadline tidak boleh sebelum hari ini.",
    due_too_far: "Deadline maksimal satu tahun dari hari ini.",
    parts_count: "Satu tugas berisi 1–12 bagian.",
    too_many_tasks: "Kelompok ini sudah punya 100 tugas. Hapus yang sudah tidak dipakai.",
    task_forbidden: "Hanya pembuat tugas atau pemilik kelompok yang bisa mengubahnya.",
    task_overdue: "Deadline tugas ini sudah lewat, jadi bagiannya tidak bisa diambil lagi.",
    part_taken: "Bagian ini sudah diambil anggota lain.",
    part_done: "Bagian ini sudah selesai.",
    part_open: "Bagian ini belum diambil siapa pun.",
    last_part: "Tugas butuh minimal satu bagian. Hapus tugasnya jika tidak diperlukan.",
    not_assignee: "Hanya pemegang bagian atau pemilik kelompok yang bisa melepasnya.",
    range_order: "Tanggal akhir harus setelah tanggal mulai.",
    range_future: "Tanggal akhir tidak boleh melewati hari ini.",
    range_too_long: "Rentang maksimal 92 hari.",
    range_too_old: "Rentang harus dalam satu tahun terakhir.",
    nothing_to_share: "Belum ada progres hari ini untuk dibagikan. Selesaikan satu cicilan atau sesi fokus dulu.",
    nothing_to_wrap: "Belum ada kontribusi (0j 0m) di rentang ini, jadi Wrapped belum bisa dibuat.",
    demo_locked: "Username akun demo tidak bisa diubah.",
    unavailable: "Fitur sosial belum disiapkan di database.",
    save_failed: "Belum tersimpan. Periksa koneksi lalu coba lagi.",
  },
};

const en: SocialContent = {
  nav: "Shared streaks",
  title: "Shared",
  emphasis: "streaks",
  intro: "Study with real friends: groups, chat, a shared streak and a workload map that only holds what each of you chooses to share.",
  demoNote: "Demo: Alya, Raka and Nadia are three real accounts. Sign in as another one in a private window to try a two-person flow.",
  you: "You",
  someone: "Someone",
  states: {
    loading: "Loading shared streaks",
    unavailable: {
      title: "Social features are not active yet",
      body: "The collaboration tables are missing. Run the 20261214000000_collaboration.sql migration in Supabase, then reload.",
    },
    loadFailed: { title: "Social data could not load", body: "Check your connection, then reload the page." },
    notFound: {
      title: "Group not found",
      body: "This group does not exist, or you are not a member.",
      back: "Back to shared streaks",
    },
  },
  kinds: {
    personalTitle: "Personal streak",
    personalBody: (days) => `${days} days. Only from your own installments, and groups never change it.`,
    personalLink: "See in Statistics",
    groupTitle: "Group streak",
    groupBody: "One count per group. It grows when every member contributes on their own on the same day.",
  },
  rules: {
    title: "Group streak rules",
    items: [
      "Daily contribution: at least 30 minutes of focus sessions or installments logged that day.",
      "Each member is judged on their own contribution. One person's work never stands in for another's.",
      "Someone's day off (outside their work days) never breaks the streak.",
      "A member misses a work day: the streak restarts, unless the group uses a streak saver.",
      "Each group starts with 1 saver and earns 1 more every 7 kept days (max 2).",
      "Nudges: 1 per friend per day, 3 a day, only to people who have not worked yet.",
    ],
  },
  home: {
    incomingTitle: "For you",
    groupsTitle: "Groups",
    createGroup: "Create a group",
    groupsEmpty: {
      title: "No groups yet",
      body: "Create a group, then invite friends by username or with an invitation link.",
    },
    members: (count) => `${count} ${count === 1 ? "member" : "members"}`,
    roleOwner: "Owner",
    open: "Open",
  },
  status: {
    kept: "Kept today",
    at_risk: "At risk",
    resting: "Day off",
    broken: "Broken",
    starting: "Just started",
    solo: "Waiting for members",
  },
  streakDays: (count) => `${count} ${count === 1 ? "day" : "days"}`,
  doneCount: (done, total) => `${done} of ${total} contributed today`,
  invitations: {
    from: (inviter, group) => `${inviter} invited you to “${group}”`,
    members: (count) => `${count} ${count === 1 ? "member" : "members"}`,
    expires: (date) => `Valid until ${date}`,
    accept: "Join",
    decline: "Decline",
    accepted: "You joined the group.",
    declined: "Invitation declined.",
    sharingLabel: "Workload map you share",
  },
  friends: {
    title: "Friends",
    intro: "Find friends by their username. You can invite friends to groups.",
    myUsername: (username) => `Your username: @${username}`,
    searchLabel: "Search username",
    searchPlaceholder: "e.g. raka_demo",
    searchHint: "At least 2 characters. Lowercase letters, digits and underscores.",
    searching: "Searching…",
    noResults: "No matching username.",
    add: "Add",
    requested: "Sent",
    sent: (name) => `Friend request sent to ${name}.`,
    acceptedNow: (name) => `${name} had already asked you. You are friends now.`,
    incomingTitle: "Friend requests",
    outgoingTitle: "Waiting for an answer",
    accept: "Accept",
    decline: "Decline",
    cancel: "Cancel",
    remove: "Remove friend",
    removeConfirm: (name) => `Remove ${name} from your friends? You stay in shared groups until one of you leaves.`,
    removed: "Friend removed.",
    empty: { title: "No friends yet", body: "Search for a classmate's username above." },
    demoHint: "Try: alya_demo, raka_demo, nadia_demo.",
  },
  create: {
    title: "Create a group",
    intro: "You become the owner. Once created, you go straight to the Members tab to invite friends, then you can split work in the Tasks tab.",
    nameLabel: "Group name",
    namePlaceholder: "e.g. Database study group",
    descriptionLabel: "Description (optional)",
    descriptionPlaceholder: "What the group is for, e.g. the end-of-term report.",
    submit: "Create group",
    submitting: "Creating…",
    created: "Group created. Now invite your friends.",
  },
  group: {
    back: "All groups",
    tabs: {
      overview: "Overview",
      tasks: "Tasks",
      chat: "Chat",
      streak: "Streak",
      workload: "Workload map",
      members: "Members",
      wrapped: "Wrapped",
      settings: "Settings",
    },
    tabsLabel: "Group sections",
    soloTitle: "The streak starts with a second member",
    soloBody: "Invite friends by username or link. The group streak counts from the day the second member joins.",
    inviteCta: "Invite members",
    latestAnnouncement: "Latest announcement",
    noAnnouncement: "No announcements yet.",
    openChat: "Open chat",
    myToday: {
      done: "Your contribution today is in.",
      pending: "You have not contributed today. One 30-minute session is enough.",
      rest: "Today is your day off.",
      action: "Open Today",
    },
  },
  streak: {
    unit: "shared days",
    best: (count) => `Best: ${count} ${count === 1 ? "day" : "days"}`,
    started: (date) => `Started ${date}`,
    repairs: (count) => `${count} ${count === 1 ? "saver" : "savers"}`,
    statusLine: {
      kept: "Everyone contributed. The streak is safe today!",
      at_risk: "The streak is alive, but not everyone has contributed today.",
      resting: "A day off for everyone. The streak pauses, it does not break.",
      broken: "The streak broke. Start again today, or use a saver.",
      starting: "Day one counts once every member contributes.",
    },
    waitingFor: (names) => `Waiting for ${names}`,
    todayTitle: "Today",
    todayIntro: "Each member's contribution, from their own focus sessions and installments.",
    memberState: {
      active: "Contributed",
      pending: "Not yet",
      rest: "Day off",
      missed: "Missed",
      away: "Not joined yet",
    },
    minutes: (minutes) => minutes,
    privateMinutes: "minutes not shared",
    nudge: "Nudge",
    nudging: "Nudging…",
    nudgeSent: (name) => `Nudge sent to ${name}.`,
    nudgeBlocked: {
      done: "Already contributed",
      resting: "Day off",
      already: "Nudged today",
      daily_limit: "No nudges left",
      self: "",
    },
    nudgesLeft: (left) => (left > 0 ? `${left} ${left === 1 ? "nudge" : "nudges"} left today` : "No nudges left today. More tomorrow."),
    calendarTitle: "Last 14 days",
    calendarIntro: "One row per member, the last row for the group.",
    groupRow: "Group",
    dayStates: {
      kept: "kept",
      rest: "shared day off",
      missed: "broken",
      repaired: "saved",
      pending: "today, not complete",
    },
    memberDayStates: {
      active: "contributed",
      pending: "not yet",
      rest: "day off",
      missed: "missed",
      away: "not joined yet",
    },
    legend: "Green: contributed. Dashed: day off. Grey: missed. Yellow stripes: today.",
    repairTitle: "Use a streak saver?",
    repairBody: (date, left) => `${date} was missed. A saver bridges that day so the streak does not break. ${left} available.`,
    repairAction: "Use a saver",
    repaired: "Streak saved. Keep going today!",
    brokenTitle: "That's okay, start again",
    brokenBody: "One contribution from every member today starts a new count.",
    milestonesTitle: "Shared milestones",
    milestone: (days) => `${days} days`,
    nextMilestone: (left, days) => `${left} more ${left === 1 ? "day" : "days"} to the ${days}-day badge`,
    allMilestones: "Every shared badge collected.",
    historyTitle: "Streak history",
    historyEmpty: "Never broken. Keep it up!",
    pastRun: (days, from, to) => `${days} days · ${from} to ${to}`,
    nudgeHistoryTitle: "Nudge history",
    nudgeHistoryEmpty: "No nudges in the last two weeks.",
    nudgeSentRow: (name) => `You → ${name}`,
    nudgeReceivedRow: (name) => `${name} → you`,
  },
  chat: {
    title: "Chat",
    intro: "Messages reach every member live.",
    placeholder: "Write a message…",
    send: "Send",
    sending: "Sending…",
    announcement: "Send as announcement",
    announcementHint: "Only owners can post announcements.",
    reply: "Reply",
    replyingTo: (name) => `Replying to ${name}`,
    cancelReply: "Cancel reply",
    react: "React",
    loadOlder: "Load older messages",
    loadingOlder: "Loading…",
    empty: "No messages yet. Say hi to your group!",
    live: "Connected",
    offline: "Reconnecting…",
    shareTitle: "Share progress",
    shareToday: "Today's contribution",
    shareStreak: "My personal streak",
    shareNote: "Only numbers are shared, never task names or notes.",
    shared: "Progress card shared.",
    deletedMessage: "Message unavailable",
    progress: {
      focus: (minutes, finished) => `Finished a ${minutes} focus session${finished ? " and completed a task" : ""}`,
      installment: (minutes, finished) => `Put in ${minutes}${finished ? " and completed a task" : ""}`,
      summary: (minutes, sessions) => `Today: ${minutes}${sessions ? ` · ${sessions} focus ${sessions === 1 ? "session" : "sessions"}` : ""}`,
      achievement: (days, best) => `Personal streak of ${days} days (best ${best})`,
      label: "Progress card",
    },
    system: {
      created: (name) => `${name} created the group`,
      joined: (name) => `${name} joined`,
      left: (name) => `${name} left the group`,
      day_complete: (date) => `Everyone contributed on ${date}. The streak grows!`,
      repaired: (name, date) => `${name} used a saver for ${date}`,
    },
    announcementLabel: "Announcement",
    reactionsLabel: (emoji, names) => `${emoji} from ${names}`,
  },
  workload: {
    title: "Workload map",
    intro: "Each member's workload score comes from their own schedule, with the same formula as their personal pages. The group map only puts the results side by side.",
    mineTitle: "Your personal workload map",
    mineIntro: "Always complete for you, whatever you share.",
    mySharing: (level) => `What the group sees: ${level}`,
    changeSharing: "Change in Settings",
    groupTitle: "How the load is spread",
    groupIntro: "Every member is counted by name. An average is never shown on its own, so an overloaded member is never hidden.",
    weekOf: (date) => `Week of ${date}`,
    buckets: { comfortable: "Comfortable", busy: "Busy", overload: "Overloaded", noCapacity: "Free time not set", hidden: "Not shared" },
    median: (score) => `Median ${score}`,
    noMedian: "No scores yet",
    membersTitle: "Per member",
    hidden: "Not shared",
    unavailable: "Cannot be read right now",
    noCapacity: "Free time not set",
    today: "Today",
    overflow: (hours) => `${hours} does not fit the schedule`,
    load: (load, capacity) => `${load} of ${capacity}`,
    level: {
      private: { name: "Private", body: "The group sees “Not shared”. Your daily contribution still counts for the streak." },
      basic: { name: "Basic", body: "Workload score and status (Comfortable, Busy, Overloaded) today and for the next four weeks." },
      detailed: {
        name: "Detailed",
        body: "Adds the four-week daily map, planned hours against free time, and work that does not fit. Never task names.",
      },
    },
    insights: {
      overload: (names, week) => `${names} ${names.includes(",") ? "are" : "is"} overloaded in the week of ${week}. They may need help or a change of plan.`,
      uneven: (week) => `The week of ${week} is uneven: some are comfortable, some overloaded.`,
      all_comfortable: "Everyone who shares stays comfortable for the next four weeks.",
      hidden: (count) => `${count} ${count === 1 ? "member has" : "members have"} not shared their workload map.`,
      no_capacity: (names) => `${names} has not set free time yet, so there is no score.`,
      nothing_shared: "No member shares their workload map yet.",
    },
    readOnly: "The group map is read only. Nobody's personal schedule is ever changed from here.",
    calendarTitle: "Daily map (detailed)",
  },
  members: {
    title: "Members",
    intro: "Owners manage roles, make invitation links and remove members.",
    owner: "Owner",
    member: "Member",
    joined: (date) => `Joined ${date}`,
    sharing: (level) => `Workload map: ${level}`,
    makeOwner: "Make owner",
    makeMember: "Make member",
    remove: "Remove",
    removeConfirm: (name) => `Remove ${name} from the group?`,
    roleChanged: "Role changed.",
    removed: "Member removed.",
    inviteTitle: "Invite friends",
    inviteIntro: "Friends who have an account get the invitation in the app right away. Once they accept, they show up in the members list and the shared streak starts counting.",
    inviteNoFriends: "All your friends are here or already invited. Add friends from the shared streaks page.",
    invite: "Invite",
    invited: (name) => `Invitation sent to ${name}.`,
    linkTitle: "Invitation link",
    linkIntro: "For friends without an account: they sign up or sign in first, then join. Valid for 7 days.",
    createLink: "Create link",
    linkReady: "Link created.",
    copy: "Copy",
    copied: "Link copied.",
    linkOnce: "Copy it now: this link is shown only once.",
    pendingTitle: "Open invitations",
    pendingEmpty: "No open invitations.",
    pendingFriend: (name, inviter) => `${name} · invited by ${inviter}`,
    pendingLink: (uses) => `Link · used ${uses} ${uses === 1 ? "time" : "times"}`,
    expires: (date) => `until ${date}`,
    revoke: "Revoke",
    revoked: "Invitation revoked.",
    full: "The group is full (12 people).",
  },
  wrapped: {
    title: "Group Wrapped",
    intro: "A recap of the group's journey for the dates you pick, built from what was really logged. Saved as a snapshot, so every member sees the same numbers.",
    from: "From",
    to: "To",
    create: "Create Wrapped",
    creating: "Putting it together…",
    created: "Group Wrapped saved.",
    presets: { week: "7 days", month: "30 days", quarter: "90 days" },
    savedTitle: "Saved Wrapped",
    savedEmpty: "No Wrapped yet. Make the first one!",
    by: (name, date) => `Made by ${name} · ${date}`,
    view: "View",
    remove: "Delete",
    removed: "Wrapped deleted.",
    story: {
      kicker: "Group Wrapped",
      range: (from, to) => `${from} – ${to}`,
      hoursLabel: "Focus time together",
      keptDays: (kept, total) => `${kept} of ${total} days kept`,
      longestRun: "Longest run",
      sessions: "Focus sessions",
      installments: "Installments",
      activeDays: "Active days",
      repaired: (count) => `${count} ${count === 1 ? "day" : "days"} saved`,
      milestones: "Badges earned",
      noMilestones: "No badges in this range yet",
      bestDay: (date, count) => `Best day: ${date} (${count} people)`,
      membersTitle: "Member contributions",
      memberDays: (days) => `${days} ${days === 1 ? "day" : "days"} contributed`,
      memberHidden: "minutes not shared",
      hiddenNote: (count) => `${count} ${count === 1 ? "member keeps" : "members keep"} their data private: their minutes are not in the totals.`,
      workloadTitle: "Workload spread when made",
      workloadNone: "Nobody shared their workload map.",
      footer: "Done bit by bit on CitiCho",
      persona: "Group",
    },
    download: "Download image",
    share: "Share",
    shareText: (group, hours, kept) => `${group} put in ${hours} together and kept a ${kept}-day streak on CitiCho!`,
    fileName: "citicho-group-wrapped.png",
    preparing: "Preparing the image…",
    imageFailed: "The image cannot be made on this device.",
  },
  settings: {
    title: "Group settings",
    sharingTitle: "What you share",
    sharingIntro: "Applies to this group only. Your task names, notes and personal schedule are never shared.",
    autoShareTitle: "Share progress automatically",
    autoShareBody: "After a focus session or installment, post a progress card (kind of work and minutes) to this chat. Off by default.",
    save: "Save",
    saved: "Settings saved.",
    groupTitle: "Name and description",
    nameLabel: "Group name",
    descriptionLabel: "Description",
    rename: "Save changes",
    renamed: "Group updated.",
    ownerOnly: "Only owners can change this.",
    leaveTitle: "Leave the group",
    leaveBody: "Your personal streak does not change. Your past contributions stay in the group's history.",
    leaveLastOwner: "You are the last owner. Make another member an owner first in the Members tab.",
    leave: "Leave",
    leaveConfirm: "Leave this group?",
    left: "You left the group.",
    deleteTitle: "Delete the group",
    deleteBody: "The group's chat, streak and Wrapped are deleted for every member. Nobody's personal data is touched.",
    delete: "Delete group",
    deleteConfirm: "Delete this group for every member?",
    deleted: "Group deleted.",
  },
  invite: {
    title: "Group invitation",
    intro: (inviter, group) => `${inviter || "Someone"} invited you to “${group}”.`,
    members: (count) => `${count} ${count === 1 ? "member" : "members"} now`,
    join: "Join the group",
    joining: "Joining…",
    joined: "You joined!",
    states: {
      member: { title: "You are already a member", body: "Open the group to carry on." },
      revoked: { title: "This invitation was revoked", body: "Ask the group owner for a new link." },
      expired: { title: "This invitation expired", body: "Links last 7 days. Ask the group owner for a new one." },
      missing: { title: "Invitation not found", body: "Check the link, or ask for a new one." },
    },
    openGroup: "Open the group",
    privacy: "Joining does not share your tasks or schedule. You choose how much of your workload map others see.",
  },
  notifications: {
    title: "Notifications",
    open: (count) => (count ? `Notifications, ${count} unread` : "Notifications"),
    empty: "No notifications yet.",
    markAll: "Mark all as read",
    seeSettings: "Notification settings",
    remove: (text) => `Delete notification: ${text}`,
    removeRead: "Delete read ones",
    removeAll: "Delete all",
    removeAllConfirm: "Delete every notification? This cannot be undone.",
    removeAllYes: "Yes, delete all",
    cancel: "Cancel",
    removed: (count) => (count ? `${count} notifications deleted.` : "No notifications to delete."),
    removeFailed: "Notifications were not deleted. Try again.",
    kinds: {
      friend_request: (actor) => `${actor} wants to be friends`,
      friend_accepted: (actor) => `${actor} accepted your friend request`,
      group_invite: (actor, group) => `${actor} invited you to ${group}`,
      member_joined: (actor, group) => `${actor} joined ${group}`,
      chat: (actor, group, extra) => (extra.count > 1 ? `${extra.count} new messages in ${group}` : `${actor} in ${group}: ${extra.preview}`),
      mention: (actor, group, extra) => `${actor} tagged you in ${group}: ${extra.preview}`,
      announcement: (_actor, group, extra) => `${group} announcement: ${extra.preview}`,
      progress: (actor, group) => `${actor} shared progress in ${group}`,
      nudge: (actor, group) => `${actor} nudged you from ${group}`,
      streak: (_actor, group) => `Everyone in ${group} contributed today!`,
      group_task: (actor, group, extra) => groupTaskContent.en.notification(extra.event ?? "", actor, group, extra.title ?? "", extra.part ?? ""),
    },
    loadFailed: "Notifications could not load.",
  },
  preferences: {
    title: "Social notifications",
    intro: "Pick what you want to hear about. Chat messages collapse into one notification per group.",
    items: {
      friendRequests: "Friend requests",
      invitations: "Invitations and new members",
      chat: "Chat messages and announcements",
      progress: "Friends' progress cards",
      streak: "Group streak kept",
      nudges: "Nudges from friends",
      tasks: groupTaskContent.en.preference,
    },
    save: "Save notifications",
    saved: "Notification preferences saved.",
    usernameTitle: "Username",
    usernameIntro: "Friends find you by this username.",
    usernameSave: "Save username",
    usernameSaved: "Username saved.",
    usernameDemo: "Demo account usernames cannot be changed.",
  },
  today: {
    title: "Shared streaks",
    link: "Open shared streaks",
    none: "Invite classmates to keep a streak together.",
    start: "Start a shared streak",
    pendingInvites: (count) => `${count} ${count === 1 ? "invitation is" : "invitations are"} waiting for you`,
    waitingOn: (count) => (count ? `waiting for ${count}` : "everyone contributed"),
  },
  nudgeMessages: [
    "Your friend is inviting you to work on a task today!",
    "Let's not break our streak. Keep your progress going!",
    "One small installment today still counts!",
    "Your friend is on a roll. Your turn to put in an installment!",
    "Just 30 minutes keeps our streak alive.",
    "Slow and steady gets there. Do a little, okay?",
  ],
  errors: {
    invalid_input: "Check the form again.",
    invalid_username: "Usernames are 3–20 characters: lowercase letters, digits or underscores.",
    required: "This is required.",
    too_long: "Too long.",
    not_found: "Not found, or it changed. Reload the page.",
    forbidden: "You are not allowed to do this.",
    duplicate: "Already there. No need to send it again.",
    last_owner: "A group needs at least one owner. Make another member an owner first.",
    group_full: "The group is full (12 people).",
    too_many_groups: "You are in 10 groups already. Leave one first.",
    invite_not_found: "Invitation not found.",
    invite_used: "This invitation was already answered.",
    invite_expired: "This invitation expired. Ask for a new one.",
    invite_revoked: "This invitation was revoked.",
    not_member: "You are not a member of this group.",
    not_owner: "Only owners can do this.",
    nudge_done: "Your friend already contributed today.",
    nudge_resting: "Your friend has a day off today.",
    nudge_already: "You already nudged them today.",
    nudge_daily_limit: "You used all 3 nudges for today.",
    nudge_self: "You cannot nudge yourself.",
    nothing_to_repair: "There is no day to save.",
    reply_elsewhere: "The message you replied to is not in this group.",
    due_in_past: "The deadline cannot be before today.",
    due_too_far: "The deadline can be at most a year from today.",
    parts_count: "A task has 1–12 parts.",
    too_many_tasks: "This group already has 100 tasks. Delete the ones you no longer need.",
    task_forbidden: "Only the task creator or a group owner can change it.",
    task_overdue: "This task is past its deadline, so its parts can no longer be taken.",
    part_taken: "Another member already took this part.",
    part_done: "This part is already done.",
    part_open: "Nobody holds this part.",
    last_part: "A task needs at least one part. Delete the task if you no longer need it.",
    not_assignee: "Only the member holding the part or a group owner can let it go.",
    range_order: "The end date must come after the start date.",
    range_future: "The end date cannot be after today.",
    range_too_long: "The range is at most 92 days.",
    range_too_old: "The range must be within the last year.",
    nothing_to_share: "No progress today to share yet. Finish one installment or a focus session first.",
    nothing_to_wrap: "No contribution (0h 0m) in this range, so there is no Wrapped to make yet.",
    demo_locked: "Demo account usernames cannot be changed.",
    unavailable: "Social features are not set up in the database yet.",
    save_failed: "Not saved yet. Check your connection and try again.",
  },
};

export const socialContent: Record<Language, SocialContent> = { id, en };

export function socialError(language: Language, code: string): string {
  const errors = socialContent[language].errors;
  return errors[code] ?? errors.save_failed;
}
