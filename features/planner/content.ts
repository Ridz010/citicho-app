import type { Language } from "@/lib/preferences";
import type { WorkloadStatus } from "@/lib/workload";
import { daysBetween, toDisplayDate, type IsoDate } from "./domain/dates";
import type { UnallocatedReason } from "./domain/schedule";

type Localized<Content> = Record<Language, Content>;

export interface PlannerContent {
  nav: {
    label: string;
    today: string;
    deadlines: string;
    schedule: string;
    stats: string;
    social: string;
    wrapped: string;
    assistant: string;
    guide: string;
    settings: string;
    addDeadline: string;
    landing: string;
    signOut: string;
    account: string;
    toggleSidebar: string;
  };
  demoBanner: { label: string; body: string; reset: string; resetting: string; done: string };
  status: Record<WorkloadStatus, string>;
  statusHint: Record<WorkloadStatus, string>;
  noCapacityStatus: string;
  today: {
    greeting: (name: string) => string;
    emphasis: string;
    title: string;
    intro: string;
    markDone: string;
    marking: string;
    markedDone: (title: string) => string;
    finished: (title: string) => string;
    undo: string;
    due: string;
    emptyNoDeadlines: { title: string; body: string; action: string };
    emptyNoCapacity: { title: string; body: string; action: string };
    emptyRestDay: { title: string; body: (nextDay: string) => string };
    emptyAllPlanned: { title: string; body: string };
  };
  weeks: {
    title: string;
    intro: string;
    weekOf: (date: string) => string;
    loadOf: (load: string, capacity: string) => string;
    noCapacity: string;
    thisWeek: string;
    openSchedule: string;
  };
  unplanned: {
    title: string;
    intro: string;
    reasons: Record<UnallocatedReason, string>;
    fixDate: string;
    fixCapacity: string;
  };
  upcoming: { title: string; empty: string; all: string };
  deadlines: {
    title: string;
    emphasis: string;
    intro: string;
    filters: { active: string; done: string; label: string };
    emptyActive: { title: string; body: string };
    emptyDone: { title: string; body: string };
    progress: (done: string, total: string) => string;
    edit: (title: string) => string;
    remove: (title: string) => string;
    removed: (title: string) => string;
    restored: string;
    finishedLabel: string;
  };
  form: {
    createTitle: string;
    editTitle: string;
    title: string;
    titlePlaceholder: string;
    dueDate: string;
    estimatedHours: string;
    estimatedHint: string;
    submitCreate: string;
    submitEdit: string;
    saving: string;
    cancel: string;
    close: string;
    created: string;
    updated: string;
  };
  schedule: {
    title: string;
    emphasis: string;
    intro: string;
    previous: string;
    next: string;
    weekRange: (from: string, to: string) => string;
    capacityLabel: string;
    capacityDefault: string;
    capacityCustom: string;
    editCapacity: string;
    saveCapacity: string;
    resetCapacity: string;
    capacitySaved: string;
    restDay: string;
    past: string;
    freeLeft: (time: string) => string;
    nothingPlanned: string;
  };
  settings: {
    title: string;
    emphasis: string;
    intro: string;
    profileTitle: string;
    displayName: string;
    weeklyHours: string;
    weeklyHoursHint: string;
    workDays: string;
    workDaysHint: string;
    save: string;
    saving: string;
    saved: string;
    accountTitle: string;
    signedInAs: (email: string) => string;
  };
  weekdayShort: string[];
  weekdayLong: string[];
  errors: Record<string, string>;
  fieldErrors: Record<string, string>;
  hours: (value: string) => string;
  relativeDue: (days: number) => string;
}

export const plannerContent: Localized<PlannerContent> = {
  id: {
    nav: {
      label: "Navigasi aplikasi",
      today: "Hari ini",
      deadlines: "Tugas",
      schedule: "Jadwal Cicil",
      stats: "Statistik",
      social: "Streak bersama",
      wrapped: "Wrapped",
      assistant: "Tanya asisten",
      guide: "Panduan",
      settings: "Pengaturan",
      addDeadline: "Tambah tugas",
      landing: "Halaman utama",
      signOut: "Keluar",
      account: "Menu akun",
      toggleSidebar: "Buka atau tutup sidebar",
    },
    demoBanner: {
      label: "Data simulasi",
      body: "Kamu memakai akun demo bersama. Pengunjung lain bisa mengubah isinya.",
      reset: "Reset data demo",
      resetting: "Mereset…",
      done: "Data demo kembali ke awal.",
    },
    status: { comfortable: "Lega", busy: "Padat", overload: "Overload" },
    statusHint: {
      comfortable: "Beban paling banyak 70% dari waktu luang.",
      busy: "Beban di atas 70% sampai pas dengan waktu luang.",
      overload: "Beban melebihi waktu luang.",
    },
    noCapacityStatus: "Isi waktu luang",
    today: {
      greeting: (name) => `Halo, ${name}.`,
      emphasis: "Cicil ini dulu.",
      title: "Cicilan hari ini",
      intro: "Satu kotak berarti 30 menit. Tandai selesai setelah kamu mengerjakannya.",
      markDone: "Selesai dicicil",
      marking: "Menyimpan…",
      markedDone: (title) => `Cicilan ${title} tercatat.`,
      finished: (title) => `${title} selesai seluruhnya.`,
      undo: "Urungkan",
      due: "Tenggat",
      emptyNoDeadlines: {
        title: "Belum ada tugas",
        body: "Tambahkan satu tugas beserta tenggat dan perkiraan jamnya. CitiCho langsung membaginya ke hari-hari sebelum tenggat.",
        action: "Tambah tugas pertama",
      },
      emptyNoCapacity: {
        title: "Isi waktu luangmu dulu",
        body: "Tanpa jumlah jam luang per minggu, tugasmu belum bisa dibagi ke hari-hari.",
        action: "Isi waktu luang",
      },
      emptyRestDay: {
        title: "Hari ini hari libur",
        body: (nextDay) => `Cicilan berikutnya dijadwalkan ${nextDay}.`,
      },
      emptyAllPlanned: {
        title: "Tidak ada cicilan hari ini",
        body: "Semua tugas aktif sudah tersebar ke hari lain, atau sudah selesai.",
      },
    },
    weeks: {
      title: "Empat minggu ke depan",
      intro: "Beban dibandingkan dengan waktu luang tiap minggu.",
      weekOf: (date) => `Minggu ${date}`,
      loadOf: (load, capacity) => `${load} dari ${capacity}`,
      noCapacity: "Waktu luang belum diisi",
      thisWeek: "Minggu ini",
      openSchedule: "Buka Jadwal Cicil",
    },
    unplanned: {
      title: "Belum muat di jadwal",
      intro: "Bagian ini tidak hilang. Pilih salah satu cara supaya muat.",
      reasons: {
        overdue: "Tenggatnya sudah lewat atau hari ini.",
        capacity_missing: "Waktu luang minggu itu belum diisi.",
        not_enough_time: "Waktu luang sebelum tenggat tidak cukup.",
      },
      fixDate: "Ubah tenggat",
      fixCapacity: "Tambah waktu luang",
    },
    upcoming: {
      title: "Tenggat terdekat",
      empty: "Tidak ada tugas aktif.",
      all: "Lihat semua tugas",
    },
    deadlines: {
      title: "Semua",
      emphasis: "tenggat.",
      intro: "Tulis satu kalimat dan biarkan asisten mengisi formulirnya, atau isi sendiri.",
      filters: { active: "Aktif", done: "Selesai", label: "Saring tenggat" },
      emptyActive: {
        title: "Tidak ada tenggat aktif",
        body: "Tenggat yang kamu tambahkan muncul di sini beserta sisa jamnya.",
      },
      emptyDone: {
        title: "Belum ada yang selesai",
        body: "Tenggat pindah ke sini setelah semua cicilannya ditandai selesai.",
      },
      progress: (done, total) => `${done} dari ${total} selesai`,
      edit: (title) => `Ubah ${title}`,
      remove: (title) => `Hapus ${title}`,
      removed: (title) => `${title} dihapus.`,
      restored: "Tenggat dikembalikan.",
      finishedLabel: "Selesai",
    },
    form: {
      createTitle: "Tugas baru",
      editTitle: "Ubah tugas",
      title: "Nama tugas",
      titlePlaceholder: "Laporan Basis Data",
      dueDate: "Tanggal tenggat",
      estimatedHours: "Butuh berapa jam sampai selesai?",
      estimatedHint: "Perkiraan total, misalnya 6. Dibulatkan ke 30 menit.",
      submitCreate: "Simpan tugas",
      submitEdit: "Simpan perubahan",
      saving: "Menyimpan…",
      cancel: "Batal",
      close: "Tutup formulir",
      created: "Tugas tersimpan dan jadwal diperbarui.",
      updated: "Perubahan tersimpan.",
    },
    schedule: {
      title: "Jadwal",
      emphasis: "cicil.",
      intro: "Setiap tugas dibagi ke hari sebelum tenggatnya: yang tenggatnya paling dekat lebih dulu, dan yang lebih sulit lebih dulu bila tenggatnya sama. Tidak pernah melebihi jam luangmu.",
      previous: "Minggu sebelumnya",
      next: "Minggu berikutnya",
      weekRange: (from, to) => `${from} sampai ${to}`,
      capacityLabel: "Waktu luang minggu ini",
      capacityDefault: "bawaan",
      capacityCustom: "khusus minggu ini",
      editCapacity: "Ubah waktu luang minggu ini",
      saveCapacity: "Simpan",
      resetCapacity: "Pakai bawaan",
      capacitySaved: "Waktu luang minggu ini tersimpan.",
      restDay: "Libur",
      past: "Sudah lewat",
      freeLeft: (time) => `${time} luang`,
      nothingPlanned: "Kosong",
    },
    settings: {
      title: "Waktu",
      emphasis: "luangmu.",
      intro: "Jadwal Cicil dihitung dari angka di sini. Ubah kapan saja, jadwal ikut menyesuaikan.",
      profileTitle: "Profil dan kapasitas",
      displayName: "Nama panggilan",
      weeklyHours: "Jam luang per minggu",
      weeklyHoursHint: "Jam yang benar-benar bisa dipakai mengerjakan tugas. Dibagi rata ke hari kerja.",
      workDays: "Hari kerja",
      workDaysHint: "Hari yang tidak dipilih tetap kosong di jadwal.",
      save: "Simpan pengaturan",
      saving: "Menyimpan…",
      saved: "Pengaturan tersimpan dan jadwal dihitung ulang.",
      accountTitle: "Akun",
      signedInAs: (email) => `Masuk sebagai ${email}`,
    },
    weekdayShort: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
    weekdayLong: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"],
    errors: {
      invalid_input: "Periksa lagi isian yang ditandai.",
      not_found: "Tenggat ini sudah tidak ada. Muat ulang halaman.",
      conflict: "Tenggat ini baru saja diubah di tempat lain. Muat ulang lalu coba lagi.",
      save_failed: "Perubahan belum tersimpan. Periksa koneksi lalu coba lagi.",
      forbidden: "Aksi ini hanya untuk akun demo.",
      load_failed: "Data belum bisa dimuat.",
    },
    fieldErrors: {
      required: "Wajib diisi.",
      too_long: "Terlalu panjang.",
      invalid_date: "Tanggal belum benar.",
      invalid_number: "Isi dengan angka.",
      too_small: "Terlalu kecil.",
      too_large: "Terlalu besar.",
      in_past: "Tanggal sudah lewat.",
      too_far: "Paling jauh satu tahun dari hari ini.",
    },
    hours: (value) => `${value} j`,
    relativeDue: (days) => {
      if (days < 0) return `lewat ${-days} hari`;
      if (days === 0) return "hari ini";
      if (days === 1) return "besok";
      return `${days} hari lagi`;
    },
  },
  en: {
    nav: {
      label: "App navigation",
      today: "Today",
      deadlines: "Tasks",
      schedule: "Installment plan",
      stats: "Statistics",
      social: "Shared streaks",
      wrapped: "Wrapped",
      assistant: "Ask the assistant",
      guide: "Guide",
      settings: "Settings",
      addDeadline: "Add task",
      landing: "Home page",
      signOut: "Sign out",
      account: "Account menu",
      toggleSidebar: "Open or close the sidebar",
    },
    demoBanner: {
      label: "Simulated data",
      body: "You are using the shared demo account. Other visitors can change its contents.",
      reset: "Reset demo data",
      resetting: "Resetting…",
      done: "Demo data is back to its starting point.",
    },
    status: { comfortable: "Comfortable", busy: "Busy", overload: "Overload" },
    statusHint: {
      comfortable: "Load is at most 70% of your free time.",
      busy: "Load is above 70% and fits your free time.",
      overload: "Load is more than your free time.",
    },
    noCapacityStatus: "Set free time",
    today: {
      greeting: (name) => `Hi, ${name}.`,
      emphasis: "Chip away at this first.",
      title: "Today's installments",
      intro: "One cell is 30 minutes. Mark it done once you have worked on it.",
      markDone: "Done for today",
      marking: "Saving…",
      markedDone: (title) => `Logged your session on ${title}.`,
      finished: (title) => `${title} is fully done.`,
      undo: "Undo",
      due: "Due",
      emptyNoDeadlines: {
        title: "No tasks yet",
        body: "Add one task with its due date and how many hours it needs. CitiCho spreads it over the days before it is due.",
        action: "Add your first task",
      },
      emptyNoCapacity: {
        title: "Set your free time first",
        body: "Without your free hours per week, tasks cannot be spread over the days.",
        action: "Set free time",
      },
      emptyRestDay: {
        title: "Today is a day off",
        body: (nextDay) => `Your next installment is on ${nextDay}.`,
      },
      emptyAllPlanned: {
        title: "Nothing planned for today",
        body: "Every active task is spread over other days, or already done.",
      },
    },
    weeks: {
      title: "The next four weeks",
      intro: "Load compared with your free time each week.",
      weekOf: (date) => `Week of ${date}`,
      loadOf: (load, capacity) => `${load} of ${capacity}`,
      noCapacity: "Free time not set",
      thisWeek: "This week",
      openSchedule: "Open the installment plan",
    },
    unplanned: {
      title: "Not in the plan yet",
      intro: "This work is not lost. Pick one way to make it fit.",
      reasons: {
        overdue: "It is due today or already past due.",
        capacity_missing: "Free time for that week is not set.",
        not_enough_time: "There is not enough free time before it is due.",
      },
      fixDate: "Change the due date",
      fixCapacity: "Add free time",
    },
    upcoming: {
      title: "Coming up",
      empty: "No active tasks.",
      all: "See all tasks",
    },
    deadlines: {
      title: "Every",
      emphasis: "deadline.",
      intro: "Write one sentence and let the assistant fill in the form, or fill it in yourself.",
      filters: { active: "Active", done: "Done", label: "Filter deadlines" },
      emptyActive: {
        title: "No active deadlines",
        body: "Deadlines you add show up here with the hours left.",
      },
      emptyDone: {
        title: "Nothing finished yet",
        body: "A deadline moves here once all of its installments are marked done.",
      },
      progress: (done, total) => `${done} of ${total} done`,
      edit: (title) => `Edit ${title}`,
      remove: (title) => `Delete ${title}`,
      removed: (title) => `${title} deleted.`,
      restored: "Deadline restored.",
      finishedLabel: "Done",
    },
    form: {
      createTitle: "New task",
      editTitle: "Edit task",
      title: "Task name",
      titlePlaceholder: "Database report",
      dueDate: "Due date",
      estimatedHours: "How many hours until it is finished?",
      estimatedHint: "Your total estimate, such as 6. Rounded to 30 minutes.",
      submitCreate: "Save task",
      submitEdit: "Save changes",
      saving: "Saving…",
      cancel: "Cancel",
      close: "Close form",
      created: "Task saved and plan updated.",
      updated: "Changes saved.",
    },
    schedule: {
      title: "Installment",
      emphasis: "plan.",
      intro: "Each task is spread over the days before it is due: nearest due date first, and the harder task first when two share a date. It never goes past your free hours.",
      previous: "Previous week",
      next: "Next week",
      weekRange: (from, to) => `${from} to ${to}`,
      capacityLabel: "Free time this week",
      capacityDefault: "default",
      capacityCustom: "this week only",
      editCapacity: "Change this week's free time",
      saveCapacity: "Save",
      resetCapacity: "Use default",
      capacitySaved: "Free time for this week saved.",
      restDay: "Day off",
      past: "Past",
      freeLeft: (time) => `${time} free`,
      nothingPlanned: "Empty",
    },
    settings: {
      title: "Your",
      emphasis: "free time.",
      intro: "The installment plan is built from these numbers. Change them any time and the plan follows.",
      profileTitle: "Profile and capacity",
      displayName: "Nickname",
      weeklyHours: "Free hours per week",
      weeklyHoursHint: "Hours you can really spend on assignments. Split evenly over your work days.",
      workDays: "Work days",
      workDaysHint: "Days you leave out stay empty in the plan.",
      save: "Save settings",
      saving: "Saving…",
      saved: "Settings saved and the plan recalculated.",
      accountTitle: "Account",
      signedInAs: (email) => `Signed in as ${email}`,
    },
    weekdayShort: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    weekdayLong: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    errors: {
      invalid_input: "Check the highlighted fields.",
      not_found: "This task no longer exists. Reload the page.",
      conflict: "This task was just changed somewhere else. Reload and try again.",
      save_failed: "Your change was not saved. Check your connection and try again.",
      forbidden: "Only the demo account can do this.",
      load_failed: "The data could not be loaded.",
    },
    fieldErrors: {
      required: "Required.",
      too_long: "Too long.",
      invalid_date: "That date is not valid.",
      invalid_number: "Enter a number.",
      too_small: "Too small.",
      too_large: "Too large.",
      in_past: "That date has passed.",
      too_far: "At most one year from today.",
    },
    hours: (value) => `${value} h`,
    relativeDue: (days) => {
      if (days < 0) return `${-days} days overdue`;
      if (days === 0) return "today";
      if (days === 1) return "tomorrow";
      return `in ${days} days`;
    },
  },
};

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

const locales: Record<Language, string> = { id: "id-ID", en: "en-GB" };

export function formatHours(minutes: number, language: Language): string {
  const value = new Intl.NumberFormat(locales[language], {
    maximumFractionDigits: 1,
  }).format(minutes / 60);
  return plannerContent[language].hours(value);
}

export function formatDate(
  date: IsoDate,
  language: Language,
  style: "short" | "long" = "short",
): string {
  return new Intl.DateTimeFormat(locales[language], {
    weekday: style === "long" ? "long" : "short",
    day: "numeric",
    month: style === "long" ? "long" : "short",
    timeZone: "UTC",
  }).format(toDisplayDate(date));
}

export function formatDayMonth(date: IsoDate, language: Language): string {
  return new Intl.DateTimeFormat(locales[language], {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(toDisplayDate(date));
}

export function relativeDue(dueDate: IsoDate, today: IsoDate, language: Language) {
  return plannerContent[language].relativeDue(daysBetween(today, dueDate));
}
