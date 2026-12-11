import type { Language } from "@/lib/preferences";

/**
 * Words for the assistant's working tools: several tasks at once, reading
 * an assignment file, the roadmap of one task and the consultation. Error
 * codes that only these tools return live here too.
 */
export interface ToolsContent {
  composer: { single: string; batch: string; label: string };
  batch: {
    intro: string;
    textLabel: string;
    textPlaceholder: string;
    textSubmit: string;
    textPending: string;
    or: string;
    fileLabel: string;
    fileHint: string;
    fileSubmit: string;
    filePending: string;
    fileChosen: (name: string) => string;
    addRow: string;
    reviewTitle: (count: number) => string;
    reviewIntro: string;
    rowLabel: (index: number) => string;
    title: string;
    dueDate: string;
    hours: string;
    difficulty: string;
    notes: string;
    why: string;
    remove: (title: string) => string;
    saveAll: (count: number) => string;
    saving: string;
    saved: (count: number) => string;
    fixRows: string;
    empty: string;
    missingDate: string;
    missingHours: string;
    privacy: string;
    source: (model: string) => string;
  };
  roadmap: {
    title: string;
    intro: string;
    generate: string;
    regenerate: string;
    pending: string;
    created: (count: number) => string;
    empty: string;
    finished: string;
    stepLabel: (title: string) => string;
    target: (date: string) => string;
    noRoom: string;
    doneLabel: string;
    progress: (done: number, total: number) => string;
    next: string;
    open: string;
    source: (model: string) => string;
  };
  consult: {
    title: string;
    emphasis: string;
    intro: string;
    label: string;
    placeholder: string;
    send: string;
    sending: string;
    clear: string;
    cleared: string;
    empty: string;
    you: string;
    coach: string;
    suggestions: string[];
    knows: string;
    knowsList: string[];
    tooLong: string;
    source: (model: string) => string;
  };
  errors: Record<string, string>;
}

export const toolsContent: Record<Language, ToolsContent> = {
  id: {
    composer: { single: "Satu tugas", batch: "Beberapa tugas atau file", label: "Cara menambah tugas" },
    batch: {
      intro:
        "Tempel daftar tugas atau unggah file tugas. Asisten memisahkan tiap tugas, menebak tenggat dan jamnya, lalu menilai seberapa sulit beserta alasannya. Semua bisa kamu ubah sebelum disimpan.",
      textLabel: "Tempel daftar tugas",
      textPlaceholder:
        "Laporan praktikum basis data kumpul Jumat\nKuis kalkulus Senin depan, bab 4 dan 5\nEsai PKN 1.500 kata tanggal 20",
      textSubmit: "Pisahkan jadi tugas",
      textPending: "Memisahkan tugas…",
      or: "atau",
      fileLabel: "Unggah file tugas",
      fileHint: "PDF, Word (.docx), teks, atau foto soal (PNG, JPG, WebP). Paling besar 4 MB.",
      fileSubmit: "Baca file",
      filePending: "Membaca file…",
      fileChosen: (name) => `Dipilih: ${name}`,
      addRow: "Tambah baris kosong",
      reviewTitle: (count) => `Periksa ${count} tugas`,
      reviewIntro: "Ubah tenggat, jam, dan tingkat kesulitan tiap tugas bila perlu. Tidak ada yang tersimpan sebelum kamu menekan tombol simpan.",
      rowLabel: (index) => `Tugas ${index}`,
      title: "Nama tugas",
      dueDate: "Tenggat",
      hours: "Jam",
      difficulty: "Kesulitan",
      notes: "Catatan",
      why: "Alasan kesulitan:",
      remove: (title) => `Hapus baris ${title || "kosong"}`,
      saveAll: (count) => `Simpan ${count} tugas`,
      saving: "Menyimpan…",
      saved: (count) => `${count} tugas masuk ke jadwal.`,
      fixRows: "Ada baris yang perlu dibetulkan. Lihat tanda merah di bawah.",
      empty: "Belum ada tugas untuk diperiksa. Tempel daftar, unggah file, atau tambah baris kosong.",
      missingDate: "Tenggat tidak ditemukan, isi sendiri.",
      missingHours: "Jam tidak ditemukan, isi sendiri.",
      privacy: "File hanya dibaca untuk permintaan ini lalu dibuang, tidak disimpan di server.",
      source: (model) => `Diisi oleh ${model}. Tebakan tenggat, jam, dan kesulitan bisa keliru, jadi periksa dulu.`,
    },
    roadmap: {
      title: "Roadmap tugas",
      intro:
        "Asisten memecah tugas ini menjadi langkah kecil sesuai jam yang tersisa. Tanggal tiap langkah diambil dari jadwal cicilanmu, jadi selalu cocok dengan rencana.",
      generate: "Buat roadmap",
      regenerate: "Buat ulang roadmap",
      pending: "Menyusun langkah…",
      created: (count) => `Roadmap berisi ${count} langkah tersimpan.`,
      empty: "Belum ada roadmap untuk tugas ini.",
      finished: "Tugas ini sudah selesai.",
      stepLabel: (title) => `Tandai selesai: ${title}`,
      target: (date) => `target ${date}`,
      noRoom: "belum ada slot",
      doneLabel: "selesai",
      progress: (done, total) => `${done} dari ${total} langkah selesai`,
      next: "Langkah berikutnya",
      open: "Roadmap",
      source: (model) => `Langkah disusun oleh ${model}. Ubah urutan dengan membuat ulang bila kurang pas.`,
    },
    consult: {
      title: "Tanya",
      emphasis: "asisten",
      intro:
        "Konsultasikan rencanamu. Asisten membaca tugas, skor beban, dan kebiasaanmu dari riwayat sesi fokus, lalu menjawab singkat.",
      label: "Pertanyaanmu",
      placeholder: "Minggu ini terasa berat, tugas mana yang sebaiknya kugeser?",
      send: "Kirim",
      sending: "Menjawab…",
      clear: "Hapus percakapan",
      cleared: "Percakapan dihapus.",
      empty: "Belum ada percakapan. Pilih salah satu pertanyaan di bawah atau tulis sendiri.",
      you: "Kamu",
      coach: "Asisten",
      suggestions: [
        "Tugas mana yang harus kukerjakan dulu hari ini?",
        "Minggu ini terlalu berat, apa yang bisa kugeser?",
        "Kenapa sesi belakangan terasa lebih berat?",
        "Bagaimana membagi tugas tersulitku?",
      ],
      knows: "Yang dibaca asisten:",
      knowsList: [
        "tugas aktif, tenggat, sisa jam, kesulitan, dan langkah roadmap",
        "skor beban tiga minggu ke depan",
        "kebiasaan: jam kerja 7 hari terakhir dan rating berat sesi fokus",
      ],
      tooLong: "Paling banyak 600 karakter.",
      source: (model) => `Jawaban dari ${model} lewat OpenRouter. Periksa sebelum mengikutinya.`,
    },
    errors: {
      file_missing: "Pilih file dulu.",
      file_too_large: "File lebih dari 4 MB. Kecilkan atau ambil halaman yang berisi tugas saja.",
      file_type: "Jenis file ini belum bisa dibaca. Pakai PDF, .docx, .txt, atau foto.",
      file_empty: "Tidak ada teks di file ini (mungkin hasil scan). Coba unggah fotonya.",
      file_unreadable: "File tidak bisa dibuka. Pastikan file tidak rusak atau terkunci kata sandi.",
      task_finished: "Tugas ini sudah selesai, tidak perlu roadmap.",
      not_found: "Tugas tidak ditemukan. Muat ulang halaman.",
      save_failed: "Tidak bisa menyimpan. Coba lagi.",
      too_long_text: "Paling banyak 4.000 karakter.",
    },
  },
  en: {
    composer: { single: "One task", batch: "Several tasks or a file", label: "How to add tasks" },
    batch: {
      intro:
        "Paste a list of tasks or upload an assignment file. The assistant separates each task, guesses its due date and hours, and rates how hard it is with a reason. You can change everything before saving.",
      textLabel: "Paste a task list",
      textPlaceholder:
        "Database lab report due Friday\nCalculus quiz next Monday, chapters 4 and 5\nCivics essay 1,500 words on the 20th",
      textSubmit: "Split into tasks",
      textPending: "Splitting tasks…",
      or: "or",
      fileLabel: "Upload an assignment file",
      fileHint: "PDF, Word (.docx), text, or a photo of the assignment (PNG, JPG, WebP). Up to 4 MB.",
      fileSubmit: "Read file",
      filePending: "Reading file…",
      fileChosen: (name) => `Selected: ${name}`,
      addRow: "Add an empty row",
      reviewTitle: (count) => `Check ${count} ${count === 1 ? "task" : "tasks"}`,
      reviewIntro: "Change each task's due date, hours and difficulty if needed. Nothing is saved until you press save.",
      rowLabel: (index) => `Task ${index}`,
      title: "Task name",
      dueDate: "Due",
      hours: "Hours",
      difficulty: "Difficulty",
      notes: "Notes",
      why: "Why this difficulty:",
      remove: (title) => `Remove row ${title || "empty"}`,
      saveAll: (count) => `Save ${count} ${count === 1 ? "task" : "tasks"}`,
      saving: "Saving…",
      saved: (count) => `${count} ${count === 1 ? "task" : "tasks"} added to the plan.`,
      fixRows: "Some rows need fixing. See the marks below.",
      empty: "No tasks to check yet. Paste a list, upload a file, or add an empty row.",
      missingDate: "No due date found, add it yourself.",
      missingHours: "No hours found, add them yourself.",
      privacy: "The file is read for this request only and then discarded; it is not stored on the server.",
      source: (model) => `Filled in by ${model}. Guessed dates, hours and difficulty can be wrong, so check them.`,
    },
    roadmap: {
      title: "Task roadmap",
      intro:
        "The assistant breaks this task into small steps that fit the hours left. Each step's date comes from your installment plan, so it always matches the schedule.",
      generate: "Make a roadmap",
      regenerate: "Make it again",
      pending: "Planning steps…",
      created: (count) => `Roadmap with ${count} steps saved.`,
      empty: "No roadmap for this task yet.",
      finished: "This task is finished.",
      stepLabel: (title) => `Mark done: ${title}`,
      target: (date) => `target ${date}`,
      noRoom: "no slot yet",
      doneLabel: "done",
      progress: (done, total) => `${done} of ${total} steps done`,
      next: "Next step",
      open: "Roadmap",
      source: (model) => `Steps planned by ${model}. Make it again if the order does not fit.`,
    },
    consult: {
      title: "Ask the",
      emphasis: "assistant",
      intro:
        "Talk through your plan. The assistant reads your tasks, workload score and the habits in your focus-session history, then answers briefly.",
      label: "Your question",
      placeholder: "This week feels heavy, which task should I move?",
      send: "Send",
      sending: "Answering…",
      clear: "Clear conversation",
      cleared: "Conversation cleared.",
      empty: "No conversation yet. Pick a question below or write your own.",
      you: "You",
      coach: "Assistant",
      suggestions: [
        "Which task should I do first today?",
        "This week is too heavy, what can I move?",
        "Why have my sessions felt heavier lately?",
        "How should I split my hardest task?",
      ],
      knows: "What the assistant reads:",
      knowsList: [
        "active tasks, due dates, hours left, difficulty and roadmap steps",
        "workload score for the next three weeks",
        "habits: hours worked in the last 7 days and focus-session ratings",
      ],
      tooLong: "At most 600 characters.",
      source: (model) => `Answer from ${model} via OpenRouter. Check it before you follow it.`,
    },
    errors: {
      file_missing: "Choose a file first.",
      file_too_large: "The file is over 4 MB. Shrink it or keep only the pages with the tasks.",
      file_type: "This kind of file cannot be read yet. Use PDF, .docx, .txt or a photo.",
      file_empty: "There is no text in this file (it may be a scan). Try uploading a photo of it.",
      file_unreadable: "The file could not be opened. Check that it is not damaged or password-protected.",
      task_finished: "This task is finished; it needs no roadmap.",
      not_found: "Task not found. Reload the page.",
      save_failed: "Could not save. Try again.",
      too_long_text: "At most 4,000 characters.",
    },
  },
};
