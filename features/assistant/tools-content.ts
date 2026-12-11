import type { Language } from "@/lib/preferences";

/**
 * Words for the assistant's working tools: several tasks at once, reading
 * an assignment file, the roadmap of one task and the consultation. Error
 * codes that only these tools return live here too.
 */
export interface ToolsContent {
  composer: {
    label: string;
    question: string;
    intro: string;
    choices: Record<"manual" | "sentence" | "file", { title: string; body: string }>;
    pickFirst: string;
    step: (n: number) => string;
    sentenceStep: string;
    formStep: string;
    titleHint: string;
  };
  batch: {
    intro: string;
    sourceLabel: string;
    sources: { file: string; text: string };
    sourceStep: string;
    reviewStep: string;
    notAttached: string;
    offline: {
      action: string;
      hint: string;
      /** Why the assistant could not read it, keyed by its error code. */
      reasons: Record<"quota" | "rate_limited" | "other", string>;
      fellBack: (reason: string) => string;
      chosen: string;
      ocrLoading: string;
      ocrReading: (percent: number) => string;
    };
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
    composer: {
      label: "Cara menambah tugas",
      question: "Mau menambah tugas dengan cara apa?",
      intro: "Ketiga cara berakhir di formulir yang bisa kamu periksa dulu. Tidak ada yang tersimpan sebelum kamu menekan Simpan.",
      choices: {
        manual: {
          title: "Isi sendiri",
          body: "Kamu sudah tahu nama tugas, tenggat, dan kira-kira butuh berapa jam.",
        },
        sentence: {
          title: "Ceritakan ke asisten",
          body: "Tulis satu kalimat seperti “Laporan basis data kumpul Jumat, 6 jam”. Asisten mengisi formulirnya.",
        },
        file: {
          title: "Dari file atau daftar",
          body: "Punya file soal (PDF, Word, foto) atau banyak tugas sekaligus. Asisten memecahnya jadi beberapa tugas, dan tetap bisa dibaca tanpa AI saat kuotanya habis.",
        },
      },
      pickFirst: "Pilih salah satu cara di atas untuk mulai.",
      step: (n) => `Langkah ${n}`,
      sentenceStep: "Tulis tugasmu dalam satu kalimat",
      formStep: "Periksa formulir, lalu simpan",
      titleHint: "Cukup nama singkatnya. File soal tidak diunggah di sini, pakai cara “Dari file atau daftar”.",
    },
    batch: {
      intro:
        "Tempel daftar tugas atau unggah file tugas. Asisten memisahkan tiap tugas, menebak tenggat dan jamnya, lalu menilai seberapa sulit beserta alasannya. Semua bisa kamu ubah sebelum disimpan.",
      sourceLabel: "Sumber tugas",
      sources: { file: "Unggah file soal", text: "Tempel teks daftar" },
      sourceStep: "Pilih file atau tempel daftar tugasnya",
      reviewStep: "Periksa tiap tugas, lalu simpan semuanya",
      notAttached:
        "File tidak dilampirkan ke tugas. Asisten hanya membaca isinya untuk membuat daftar tugas, lalu file dibuang.",
      offline: {
        action: "Baca tanpa AI",
        hint: "Tanpa kuota asisten: teks dipisah dengan aturan sederhana, foto dibaca dengan OCR di perangkatmu. Tenggat dan jam hanya terisi bila tertulis jelas.",
        reasons: {
          quota: "Kuota asisten sedang habis.",
          rate_limited: "Batas permintaan asisten per jam tercapai.",
          other: "Asisten sedang tidak bisa dipakai.",
        },
        fellBack: (reason) => `${reason} Jadi teksnya dibaca langsung tanpa AI. Periksa tiap baris sebelum menyimpan.`,
        chosen: "Dibaca tanpa AI di perangkatmu. Tenggat dan jam hanya terisi bila tertulis jelas, jadi periksa tiap baris.",
        ocrLoading: "Menyiapkan pembaca teks foto. Pertama kali perlu mengunduh beberapa MB…",
        ocrReading: (percent) => `Membaca teks dari foto… ${percent}%`,
      },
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
      ocr_failed: "Foto tidak bisa dibaca. Pastikan tulisannya jelas, terang, dan tidak miring.",
      local_empty: "Tidak ada tugas yang bisa dikenali. Coba tempel teksnya, atau tambah baris kosong dan isi sendiri.",
      needs_ocr: "File ini perlu dibaca sebagai foto.",
    },
  },
  en: {
    composer: {
      label: "How to add tasks",
      question: "How do you want to add a task?",
      intro: "All three ways end in a form you can check first. Nothing is saved until you press Save.",
      choices: {
        manual: {
          title: "Fill it in myself",
          body: "You already know the task name, the due date and roughly how many hours it needs.",
        },
        sentence: {
          title: "Tell the assistant",
          body: "Write one sentence like “Database report due Friday, 6 hours”. The assistant fills in the form.",
        },
        file: {
          title: "From a file or a list",
          body: "Have an assignment file (PDF, Word, photo) or many tasks at once. The assistant splits it into tasks, and it can still be read without the AI when the quota runs out.",
        },
      },
      pickFirst: "Pick one of the ways above to start.",
      step: (n) => `Step ${n}`,
      sentenceStep: "Describe your task in one sentence",
      formStep: "Check the form, then save",
      titleHint: "Just a short name. Assignment files are not uploaded here; use “From a file or a list”.",
    },
    batch: {
      intro:
        "Paste a list of tasks or upload an assignment file. The assistant separates each task, guesses its due date and hours, and rates how hard it is with a reason. You can change everything before saving.",
      sourceLabel: "Where the tasks come from",
      sources: { file: "Upload an assignment file", text: "Paste a text list" },
      sourceStep: "Choose a file or paste the task list",
      reviewStep: "Check each task, then save them all",
      notAttached:
        "The file is not attached to a task. The assistant only reads it to make the task list, then the file is discarded.",
      offline: {
        action: "Read without AI",
        hint: "No assistant quota needed: text is split with simple rules and photos are read with OCR on your device. Due dates and hours are only filled in when written plainly.",
        reasons: {
          quota: "The assistant's quota is used up.",
          rate_limited: "The assistant's hourly request limit was reached.",
          other: "The assistant cannot be used right now.",
        },
        fellBack: (reason) => `${reason} So the text was read directly, without the AI. Check every row before saving.`,
        chosen: "Read without the AI, on your device. Due dates and hours are only filled in when written plainly, so check every row.",
        ocrLoading: "Getting the photo reader ready. The first time downloads a few MB…",
        ocrReading: (percent) => `Reading the text in the photo… ${percent}%`,
      },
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
      ocr_failed: "The photo could not be read. Make sure the writing is sharp, well lit and straight.",
      local_empty: "No task could be recognised. Paste the text instead, or add an empty row and fill it in.",
      needs_ocr: "This file has to be read as a photo.",
    },
  },
};
