import type { Language } from "@/lib/preferences";
import type { PartStatus } from "./domain/group-tasks";

/**
 * Words for Tugas Kelompok. The one promise the copy keeps repeating: a part
 * reaches your planner only when you take it yourself.
 */
export interface TaskContent {
  title: string;
  intro: string;
  create: {
    open: string;
    title: string;
    intro: string;
    name: string;
    namePlaceholder: string;
    description: string;
    descriptionPlaceholder: string;
    due: string;
    partsTitle: string;
    partsHint: string;
    partName: (index: number) => string;
    partLabel: string;
    partPlaceholder: string;
    partHours: string;
    addPart: string;
    removePart: (index: number) => string;
    total: (hours: string) => string;
    submit: string;
    created: string;
  };
  empty: { title: string; body: string };
  due: (date: string) => string;
  overdue: string;
  createdBy: (name: string) => string;
  progress: (percent: number, done: number, total: number) => string;
  finished: string;
  status: Record<PartStatus, string>;
  holder: (name: string) => string;
  partProgress: (done: string, total: string) => string;
  actions: {
    claim: string;
    claimTitle: (part: string) => string;
    claimBody: (hours: string, date: string) => string;
    claimConfirm: string;
    claimed: string;
    openPersonal: string;
    release: string;
    releaseTitle: (part: string) => string;
    releaseBody: string;
    releaseKeep: string;
    releaseDelete: string;
    released: string;
    unassign: string;
    unassignTitle: (name: string) => string;
    unassignBody: string;
    unassigned: string;
    removePart: string;
    removedPart: string;
    addPart: string;
    addPartSave: string;
    addedPart: string;
    deleteTask: string;
    deleteTitle: (task: string) => string;
    deleteBody: string;
    deleted: string;
    cancel: string;
    more: (task: string) => string;
  };
  shares: { title: string; intro: string; none: string; held: (hours: string, parts: number) => string; done: (hours: string) => string };
  rules: { title: string; items: string[] };
  /** Description of the personal task a claim creates. */
  personalDescription: (task: string, group: string, description: string) => string;
  overviewTitle: string;
  overviewOpen: (count: number) => string;
  overviewMine: (count: number) => string;
  overviewNone: string;
  overviewLink: string;
  system: {
    task_created: (name: string, task: string, parts: number) => string;
    part_claimed: (name: string, part: string, task: string) => string;
    part_released: (name: string, part: string, task: string) => string;
    part_done: (name: string, part: string, task: string) => string;
    task_done: (task: string) => string;
    task_updated: (name: string, task: string) => string;
  };
  notification: (event: string, actor: string, group: string, title: string, part: string) => string;
  preference: string;
  unavailable: { title: string; body: string };
  composer: {
    question: string;
    intro: string;
    choices: Record<"manual" | "sentence" | "file", { title: string; body: string }>;
    pickFirst: string;
    sentenceStep: string;
    sentenceLabel: string;
    sentencePlaceholder: string;
    sentenceHint: string;
    sourceStep: string;
    textLabel: string;
    textPlaceholder: string;
    readAi: string;
    reading: string;
    readLocal: string;
    localHint: string;
    formStep: string;
    filledAi: (model: string) => string;
    filledLocal: string;
    fellBack: (reason: string) => string;
    checkNotes: string;
    why: (reason: string) => string;
    missingDate: string;
    localEmpty: string;
  };
  edit: {
    open: string;
    title: string;
    intro: string;
    heldNote: (count: number) => string;
    save: string;
    saved: string;
    partEdit: (part: string) => string;
    partButton: string;
    partSave: string;
    partSaved: string;
  };
  sync: {
    due: (group: string, mine: string) => string;
    title: string;
    action: string;
    done: string;
  };
}

const id: TaskContent = {
  title: "Tugas Kelompok",
  intro: "Pecah tugas bersama menjadi beberapa bagian, lalu setiap anggota mengambil bagiannya sendiri. Bagian yang kamu ambil masuk ke planner pribadimu dan dijadwalkan seperti tugas biasa.",
  create: {
    open: "Tugas kelompok baru",
    title: "Tugas kelompok baru",
    intro: "Tulis tugasnya, lalu pecah menjadi bagian yang bisa dikerjakan satu orang. Belum ada yang masuk ke planner siapa pun sampai bagiannya diambil.",
    name: "Nama tugas",
    namePlaceholder: "Contoh: Laporan akhir Basis Data",
    description: "Catatan (opsional)",
    descriptionPlaceholder: "Ketentuan dosen, tautan dokumen, pembagian bab…",
    due: "Deadline",
    partsTitle: "Bagian tugas",
    partsHint: "1–12 bagian. Perkiraan jam dibulatkan ke 30 menit, seperti tugas pribadi.",
    partName: (index) => `Nama bagian ${index}`,
    partLabel: "Nama bagian",
    partPlaceholder: "Contoh: Bab 2 Tinjauan Pustaka",
    partHours: "Perkiraan jam",
    addPart: "Tambah bagian",
    removePart: (index) => `Hapus bagian ${index}`,
    total: (hours) => `Total ${hours}`,
    submit: "Buat tugas",
    created: "Tugas kelompok dibuat. Ajak anggota mengambil bagiannya.",
  },
  empty: {
    title: "Belum ada tugas kelompok",
    body: "Buat satu tugas, pecah jadi beberapa bagian, lalu biarkan setiap anggota memilih bagiannya.",
  },
  due: (date) => `Deadline ${date}`,
  overdue: "Lewat deadline",
  createdBy: (name) => `Dibuat ${name}`,
  progress: (percent, done, total) => `${percent}% · ${done} dari ${total} bagian selesai`,
  finished: "Selesai",
  status: { open: "Belum diambil", claimed: "Dikerjakan", done: "Selesai" },
  holder: (name) => name,
  partProgress: (done, total) => `${done} dari ${total}`,
  actions: {
    claim: "Ambil bagian ini",
    claimTitle: (part) => `Ambil “${part}”?`,
    claimBody: (hours, date) =>
      `Satu tugas ${hours} dengan deadline ${date} akan masuk ke planner pribadimu dan ikut dijadwalkan di Cicilan 30 Menit serta Skor Beban. Progresmu di bagian ini terlihat oleh anggota kelompok.`,
    claimConfirm: "Ambil dan tambahkan ke planner",
    claimed: "Bagian diambil dan masuk ke planner-mu.",
    openPersonal: "Buka di planner",
    release: "Lepas",
    releaseTitle: (part) => `Lepas “${part}”?`,
    releaseBody: "Bagian ini kembali terbuka untuk anggota lain. Tugas di planner-mu bisa disimpan atau dihapus.",
    releaseKeep: "Lepas, simpan tugasku",
    releaseDelete: "Lepas dan hapus dari planner",
    released: "Bagian dilepas.",
    unassign: "Bebaskan",
    unassignTitle: (name) => `Bebaskan bagian dari ${name}?`,
    unassignBody: "Bagian kembali terbuka. Planner pribadinya tidak diubah; tugasnya hanya tidak lagi terhubung ke kelompok.",
    unassigned: "Bagian dibebaskan.",
    removePart: "Hapus bagian",
    removedPart: "Bagian dihapus.",
    addPart: "Tambah bagian",
    addPartSave: "Simpan bagian",
    addedPart: "Bagian ditambahkan.",
    deleteTask: "Hapus tugas kelompok",
    deleteTitle: (task) => `Hapus “${task}”?`,
    deleteBody: "Tugas dan semua bagiannya hilang dari kelompok. Tugas yang sudah masuk ke planner anggota tetap ada di planner mereka.",
    deleted: "Tugas kelompok dihapus.",
    cancel: "Batal",
    more: (task) => `Pilihan untuk ${task}`,
  },
  shares: {
    title: "Pembagian kerja",
    intro: "Jumlah jam bagian yang dipegang setiap anggota. Semua anggota tampil, termasuk yang belum mengambil apa pun.",
    none: "Belum mengambil bagian",
    held: (hours, parts) => `${hours} · ${parts} bagian`,
    done: (hours) => `${hours} selesai`,
  },
  rules: {
    title: "Cara kerjanya",
    items: [
      "Membuat tugas kelompok tidak mengubah planner siapa pun.",
      "Bagian baru masuk ke planner-mu setelah kamu menekan Ambil. Estimasi, deadline dan tingkat kesulitannya ikut dari tugas kelompok.",
      "Kerjakan seperti tugas biasa: cicil 30 menit atau sesi fokus. Progresnya otomatis terlihat di sini dan ikut menghitung streak kelompok.",
      "Melepas bagian membuatnya terbuka lagi. Kamu memilih tugas di planner-mu disimpan atau dihapus.",
      "Pemilik kelompok bisa membebaskan bagian anggota lain tanpa menyentuh planner pribadinya.",
      "Pembuat tugas atau pemilik bisa mengubah nama, deadline, dan kesulitan. Planner pemegang bagian tidak ikut berubah; mereka bisa menekan Samakan di planner-ku.",
    ],
  },
  personalDescription: (task, group, description) =>
    `Bagian dari tugas kelompok “${task}” di ${group}. Progres bagian ini terlihat oleh anggota kelompok.${description ? `\n\n${description}` : ""}`,
  overviewTitle: "Tugas kelompok",
  overviewOpen: (count) => `${count} bagian belum diambil`,
  overviewMine: (count) => `${count} bagian sedang kamu kerjakan`,
  overviewNone: "Belum ada tugas kelompok.",
  overviewLink: "Buka Tugas",
  system: {
    task_created: (name, task, parts) => `${name} membuat tugas “${task}” (${parts} bagian)`,
    part_claimed: (name, part, task) => `${name} mengambil “${part}” dari “${task}”`,
    part_released: (name, part, task) => `“${part}” dari “${task}” kembali terbuka (dilepas ${name})`,
    part_done: (name, part, task) => `${name} menyelesaikan “${part}” dari “${task}”`,
    task_done: (task) => `Semua bagian “${task}” selesai!`,
    task_updated: (name, task) => `${name} mengubah tugas “${task}”. Pemegang bagian bisa menyamakan planner-nya.`,
  },
  notification: (event, actor, group, title, part) =>
    event === "claimed"
      ? `${actor} mengambil “${part}” dari “${title}” di ${group}`
      : event === "done"
        ? `Tugas “${title}” di ${group} selesai!`
        : event === "updated"
          ? `${actor} mengubah tugas “${title}” di ${group}. Samakan planner-mu bila perlu.`
        : `${actor} membuat tugas “${title}” di ${group}. Ambil bagianmu.`,
  preference: "Tugas kelompok: baru, diambil, diubah, dan selesai",
  composer: {
    question: "Bagaimana kamu ingin menambah tugas kelompok?",
    intro: "Ketiga cara berakhir di formulir yang bisa kamu periksa dulu. Tidak ada yang tersimpan sebelum kamu menekan Buat tugas.",
    choices: {
      manual: { title: "Isi sendiri", body: "Kamu sudah tahu nama tugas, deadline, dan pembagian bagiannya." },
      sentence: {
        title: "Ceritakan dalam satu kalimat",
        body: "Tulis seperti chat ke teman. Asisten mengisi nama, deadline, kesulitan, dan memecahnya jadi bagian sesuai jumlah anggota.",
      },
      file: {
        title: "Dari file atau teks soal",
        body: "Punya file soal (PDF, Word, foto) atau teks panjang dari dosen. Asisten memetakan semua bagiannya, dan tetap bisa dibaca tanpa AI saat kuotanya habis.",
      },
    },
    pickFirst: "Pilih salah satu cara di atas dulu.",
    sentenceStep: "Ceritakan tugasnya",
    sentenceLabel: "Tugas kelompok dalam satu kalimat",
    sentencePlaceholder: "Makalah PKN kelompok 4 orang, kumpul Jumat depan, kira-kira 12 jam",
    sentenceHint: "Asisten hanya mengisi formulir di bawah. Tidak ada yang tersimpan, dan belum ada yang masuk ke planner siapa pun.",
    sourceStep: "Pilih file atau tempel teks soalnya",
    textLabel: "Tempel teks soal",
    textPlaceholder: "Tempel instruksi tugas dari dosen di sini…",
    readAi: "Petakan dengan asisten",
    reading: "Membaca…",
    readLocal: "Baca tanpa AI",
    localHint: "Tanpa AI teksnya dibaca di perangkatmu: tugas yang ditemukan menjadi bagian, atau satu tugas dibagi rata ke semua anggota. Tidak memakai kuota.",
    formStep: "Periksa lalu buat tugas",
    filledAi: (model) => `Diisi oleh ${model}. Pembagian, jam, dan deadline adalah tebakan, jadi periksa dulu.`,
    filledLocal: "Dibaca tanpa AI. Deadline dan jam hanya terisi bila tertulis jelas; periksa pembagian bagiannya.",
    fellBack: (reason) => `${reason} Jadi teksnya dibaca tanpa AI. Periksa formulirnya sebelum menyimpan.`,
    checkNotes: "Perlu dicek:",
    why: (reason) => `Kenapa tingkat kesulitan ini: ${reason}`,
    missingDate: "Deadline tidak ditemukan, isi sendiri.",
    localEmpty: "Tidak ada tugas yang bisa dikenali. Isi formulirnya sendiri, atau coba tempel teksnya.",
  },
  edit: {
    open: "Ubah tugas",
    title: "Ubah tugas kelompok",
    intro: "Ubah nama, deadline, kesulitan, atau catatan. Bagian yang belum diambil langsung mengikuti.",
    heldNote: (count) =>
      `${count} bagian sudah ada di planner anggota. Planner mereka tidak diubah otomatis: pemegangnya mendapat notifikasi dan bisa menyamakan sendiri.`,
    save: "Simpan perubahan",
    saved: "Tugas kelompok diperbarui.",
    partEdit: (part) => `Ubah ${part}`,
    partButton: "Ubah",
    partSave: "Simpan",
    partSaved: "Bagian diperbarui.",
  },
  sync: {
    due: (group, mine) => `Deadline kelompok sekarang ${group}, di planner-mu masih ${mine}.`,
    title: "Nama tugas kelompok berubah, nama di planner-mu belum.",
    action: "Samakan di planner-ku",
    done: "Tugas di planner-mu disamakan.",
  },
  unavailable: {
    title: "Tugas Kelompok belum aktif",
    body: "Tabelnya belum ada di database. Jalankan migrasi 20261214120000_group_tasks.sql di Supabase, lalu muat ulang.",
  },
};

const en: TaskContent = {
  title: "Group tasks",
  intro: "Split a shared assignment into parts, then each member takes their own. A part you take goes into your personal planner and is scheduled like any task.",
  create: {
    open: "New group task",
    title: "New group task",
    intro: "Name the task, then split it into parts one person can do. Nothing reaches anyone's planner until a part is taken.",
    name: "Task name",
    namePlaceholder: "For example: Database final report",
    description: "Notes (optional)",
    descriptionPlaceholder: "Lecturer's brief, document links, who writes which chapter…",
    due: "Deadline",
    partsTitle: "Parts",
    partsHint: "1–12 parts. Hours round to 30 minutes, like a personal task.",
    partName: (index) => `Part ${index} name`,
    partLabel: "Part name",
    partPlaceholder: "For example: Chapter 2 literature review",
    partHours: "Estimated hours",
    addPart: "Add part",
    removePart: (index) => `Remove part ${index}`,
    total: (hours) => `Total ${hours}`,
    submit: "Create task",
    created: "Group task created. Ask members to take their parts.",
  },
  empty: {
    title: "No group tasks yet",
    body: "Create one task, split it into parts, and let each member pick theirs.",
  },
  due: (date) => `Due ${date}`,
  overdue: "Past due",
  createdBy: (name) => `Created by ${name}`,
  progress: (percent, done, total) => `${percent}% · ${done} of ${total} parts done`,
  finished: "Done",
  status: { open: "Not taken", claimed: "In progress", done: "Done" },
  holder: (name) => name,
  partProgress: (done, total) => `${done} of ${total}`,
  actions: {
    claim: "Take this part",
    claimTitle: (part) => `Take “${part}”?`,
    claimBody: (hours, date) =>
      `A ${hours} task due ${date} will be added to your personal planner, scheduled in 30-minute installments and counted in your workload score. Your progress on this part is visible to the group.`,
    claimConfirm: "Take it and add to my planner",
    claimed: "Part taken and added to your planner.",
    openPersonal: "Open in planner",
    release: "Let go",
    releaseTitle: (part) => `Let go of “${part}”?`,
    releaseBody: "The part opens again for other members. You choose whether to keep or delete the task in your planner.",
    releaseKeep: "Let go, keep my task",
    releaseDelete: "Let go and delete from planner",
    released: "Part released.",
    unassign: "Free up",
    unassignTitle: (name) => `Free up this part from ${name}?`,
    unassignBody: "The part opens again. Their personal planner is not changed; the task is only unlinked from the group.",
    unassigned: "Part freed up.",
    removePart: "Remove part",
    removedPart: "Part removed.",
    addPart: "Add part",
    addPartSave: "Save part",
    addedPart: "Part added.",
    deleteTask: "Delete group task",
    deleteTitle: (task) => `Delete “${task}”?`,
    deleteBody: "The task and all its parts leave the group. Tasks already in members' planners stay there.",
    deleted: "Group task deleted.",
    cancel: "Cancel",
    more: (task) => `Options for ${task}`,
  },
  shares: {
    title: "Who carries what",
    intro: "Hours of parts each member holds. Every member is listed, including those who have not taken anything.",
    none: "No parts taken",
    held: (hours, parts) => `${hours} · ${parts} ${parts === 1 ? "part" : "parts"}`,
    done: (hours) => `${hours} done`,
  },
  rules: {
    title: "How it works",
    items: [
      "Creating a group task changes nobody's planner.",
      "A part reaches your planner only after you press Take. Its estimate, deadline and difficulty come from the group task.",
      "Work on it like any task: 30-minute installments or focus sessions. Progress shows here automatically and counts toward the group streak.",
      "Letting a part go opens it again. You choose whether your planner keeps the task.",
      "Group owners can free up someone else's part without touching their personal planner.",
      "The creator or an owner can change the name, deadline and difficulty. Part holders' planners do not follow by themselves; each can press Update my planner.",
    ],
  },
  personalDescription: (task, group, description) =>
    `Part of the group task “${task}” in ${group}. Progress on this part is visible to the group.${description ? `\n\n${description}` : ""}`,
  overviewTitle: "Group tasks",
  overviewOpen: (count) => `${count} ${count === 1 ? "part" : "parts"} not taken`,
  overviewMine: (count) => `${count} ${count === 1 ? "part" : "parts"} in your hands`,
  overviewNone: "No group tasks yet.",
  overviewLink: "Open Tasks",
  system: {
    task_created: (name, task, parts) => `${name} created “${task}” (${parts} ${parts === 1 ? "part" : "parts"})`,
    part_claimed: (name, part, task) => `${name} took “${part}” of “${task}”`,
    part_released: (name, part, task) => `“${part}” of “${task}” is open again (released by ${name})`,
    part_done: (name, part, task) => `${name} finished “${part}” of “${task}”`,
    task_done: (task) => `Every part of “${task}” is done!`,
    task_updated: (name, task) => `${name} changed “${task}”. Part holders can update their planners.`,
  },
  notification: (event, actor, group, title, part) =>
    event === "claimed"
      ? `${actor} took “${part}” of “${title}” in ${group}`
      : event === "done"
        ? `“${title}” in ${group} is done!`
        : event === "updated"
          ? `${actor} changed “${title}” in ${group}. Update your planner if needed.`
        : `${actor} created “${title}” in ${group}. Take your part.`,
  preference: "Group tasks: new, taken, changed and finished",
  composer: {
    question: "How do you want to add a group task?",
    intro: "All three ways end in a form you can check first. Nothing is saved until you press Create task.",
    choices: {
      manual: { title: "Fill it in yourself", body: "You already know the task name, deadline and how to split it." },
      sentence: {
        title: "Describe it in one sentence",
        body: "Write it like a chat message. The assistant fills in the name, deadline and difficulty and splits it into parts for your group size.",
      },
      file: {
        title: "From a file or assignment text",
        body: "Have an assignment file (PDF, Word, photo) or a long brief from your lecturer. The assistant maps every part, and it still works without AI when the quota runs out.",
      },
    },
    pickFirst: "Pick one of the ways above first.",
    sentenceStep: "Describe the task",
    sentenceLabel: "The group task in one sentence",
    sentencePlaceholder: "Civics paper for 4 people, due next Friday, about 12 hours",
    sentenceHint: "The assistant only fills in the form below. Nothing is saved, and nothing reaches anyone's planner.",
    sourceStep: "Choose a file or paste the assignment text",
    textLabel: "Paste the assignment text",
    textPlaceholder: "Paste the lecturer's instructions here…",
    readAi: "Map it with the assistant",
    reading: "Reading…",
    readLocal: "Read without AI",
    localHint: "Without AI the text is read on your device: tasks it finds become parts, or one task is split evenly across the members. No quota used.",
    formStep: "Check, then create the task",
    filledAi: (model) => `Filled in by ${model}. The split, hours and deadline are guesses, so check them first.`,
    filledLocal: "Read without AI. Deadlines and hours are only filled in when written plainly; check the split.",
    fellBack: (reason) => `${reason} So the text was read without AI. Check the form before saving.`,
    checkNotes: "Worth checking:",
    why: (reason) => `Why this difficulty: ${reason}`,
    missingDate: "No deadline found, fill it in yourself.",
    localEmpty: "No task could be recognised. Fill in the form yourself, or try pasting the text.",
  },
  edit: {
    open: "Edit task",
    title: "Edit group task",
    intro: "Change the name, deadline, difficulty or notes. Parts nobody holds follow right away.",
    heldNote: (count) =>
      `${count} ${count === 1 ? "part is" : "parts are"} already in members' planners. Their planners are not changed automatically: holders get a notification and can bring theirs in line.`,
    save: "Save changes",
    saved: "Group task updated.",
    partEdit: (part) => `Edit ${part}`,
    partButton: "Edit",
    partSave: "Save",
    partSaved: "Part updated.",
  },
  sync: {
    due: (group, mine) => `The group deadline is now ${group}; your planner still says ${mine}.`,
    title: "The group task was renamed; the name in your planner was not.",
    action: "Update my planner",
    done: "Your planner task now matches.",
  },
  unavailable: {
    title: "Group tasks are not set up yet",
    body: "The tables are missing from the database. Run the 20261214120000_group_tasks.sql migration in Supabase, then reload.",
  },
};

export const groupTaskContent: Record<Language, TaskContent> = { id, en };
