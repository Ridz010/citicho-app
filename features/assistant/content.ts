import type { Language } from "@/lib/preferences";

export interface AssistantContent {
  quickAdd: {
    label: string;
    placeholder: string;
    hint: string;
    submit: string;
    pending: string;
    filled: string;
    /** The assistant could not answer, so the sentence was read by rules. */
    filledLocally: string;
    checkNotes: string;
    missingDate: string;
    missingHours: string;
  };
  coach: {
    title: string;
    intro: string;
    submit: string;
    again: string;
    pending: string;
    source: (model: string) => string;
    empty: string;
  };
  errors: Record<string, string>;
}

/** "nvidia/nemotron-3.5-super-vl:free" reads as "nemotron-3.5-super-vl". */
export function modelLabel(model: string): string {
  return model.split("/").pop()!.replace(/:free$/, "");
}

export const assistantContent: Record<Language, AssistantContent> = {
  id: {
    quickAdd: {
      label: "Ceritakan tugasmu dalam satu kalimat",
      placeholder: "Laporan basis data kumpul Jumat, kira-kira 6 jam",
      hint: "Asisten hanya mengisi formulir di bawah. Tidak ada yang tersimpan sebelum kamu menekan Simpan.",
      submit: "Isi formulir",
      pending: "Membaca kalimat…",
      filled: "Formulir terisi. Periksa sebelum menyimpan.",
      filledLocally: "Asisten sedang tidak bisa dipakai, jadi kalimatnya dibaca tanpa AI. Periksa formulirnya sebelum menyimpan.",
      checkNotes: "Perlu dicek:",
      missingDate: "Tanggal tenggat tidak ditemukan, isi sendiri.",
      missingHours: "Perkiraan jam tidak ditemukan, isi sendiri.",
    },
    coach: {
      title: "Baca rencanaku",
      intro: "Asisten membaca jadwal cicilmu dan memberi paling banyak tiga langkah yang bisa langsung dikerjakan.",
      submit: "Minta saran",
      again: "Minta saran baru",
      pending: "Membaca jadwal…",
      source: (model) => `Saran dari model ${model} lewat OpenRouter, berdasarkan angka di jadwalmu. Periksa sebelum mengikutinya.`,
      empty: "Tambahkan tugas dulu supaya ada yang bisa dibaca.",
    },
    errors: {
      too_short: "Tulis sedikit lebih panjang, misalnya nama tugas dan harinya.",
      too_long: "Paling banyak 300 karakter.",
      rate_limited: "Batas 20 permintaan per jam tercapai. Coba lagi nanti.",
      not_configured: "Asisten belum diaktifkan di server.",
      timeout: "Asisten terlalu lama menjawab. Coba lagi.",
      upstream: "Asisten sedang tidak bisa dihubungi. Coba lagi sebentar lagi.",
      quota: "Kuota asisten di OpenRouter habis. Fitur lain tetap jalan; isi formulir secara manual dulu.",
      busy: "Model AI gratis sedang ramai dipakai. Tunggu sekitar satu menit lalu coba lagi.",
      invalid_output: "Jawaban asisten tidak bisa dibaca. Coba tulis ulang kalimatnya.",
      unavailable: "Pemakaian asisten belum bisa dicatat. Coba lagi.",
      nothing_to_review: "Belum ada tugas aktif untuk dibaca.",
      invalid_input: "Permintaan tidak valid.",
    },
  },
  en: {
    quickAdd: {
      label: "Describe your task in one sentence",
      placeholder: "Database report due Friday, about 6 hours",
      hint: "The assistant only fills in the form below. Nothing is saved until you press Save.",
      submit: "Fill in the form",
      pending: "Reading your sentence…",
      filled: "Form filled in. Check it before saving.",
      filledLocally: "The assistant cannot be used right now, so the sentence was read without the AI. Check the form before saving.",
      checkNotes: "Worth checking:",
      missingDate: "No due date found, add it yourself.",
      missingHours: "No hour estimate found, add it yourself.",
    },
    coach: {
      title: "Read my plan",
      intro: "The assistant reads your installment plan and gives up to three steps you can act on right away.",
      submit: "Get advice",
      again: "Get fresh advice",
      pending: "Reading your plan…",
      source: (model) => `Advice from ${model} via OpenRouter, based on the numbers in your plan. Check it before you follow it.`,
      empty: "Add a task first so there is something to read.",
    },
    errors: {
      too_short: "Write a little more, such as the task and the day.",
      too_long: "At most 300 characters.",
      rate_limited: "You reached the limit of 20 requests per hour. Try again later.",
      not_configured: "The assistant is not enabled on the server.",
      timeout: "The assistant took too long. Try again.",
      upstream: "The assistant cannot be reached right now. Try again shortly.",
      quota: "The assistant's OpenRouter quota is used up. Everything else still works; fill in the form by hand for now.",
      busy: "The free AI model is busy. Wait about a minute and try again.",
      invalid_output: "The assistant's answer could not be read. Try rephrasing.",
      unavailable: "Assistant usage could not be recorded. Try again.",
      nothing_to_review: "There are no active tasks to read yet.",
      invalid_input: "That request is not valid.",
    },
  },
};
