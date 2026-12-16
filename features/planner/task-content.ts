import type { Language } from "@/lib/preferences";
import type { WorkloadStatus } from "@/lib/workload";
import type { Difficulty, PriorityLevel, PriorityReason, TaskStatus } from "./domain/tasks";

/**
 * Words for tasks, the board and the workload score. Written for someone who
 * has never used a planner: every label says what it means in daily terms.
 */
export interface TaskContent {
  difficulty: {
    label: string;
    hint: string;
    levels: Record<Difficulty, string>;
    short: (level: string) => string;
  };
  description: { label: string; placeholder: string; hint: string };
  priority: {
    levels: Record<PriorityLevel, string>;
    reasons: Record<PriorityReason, (days: number) => string>;
    none: string;
  };
  columns: Record<TaskStatus, { title: string; hint: string; empty: string }>;
  views: { label: string; board: string; list: string };
  move: {
    toDoing: string;
    toDone: string;
    toTodo: string;
    reopen: string;
    moved: (title: string, column: string) => string;
    finished: (title: string, hours: string) => string;
    dropHere: string;
    cardLabel: (title: string) => string;
  };
  board: {
    title: string;
    emphasis: string;
    intro: string;
    add: string;
    leftoverDone: string;
    statusLabel: string;
  };
  score: {
    label: string;
    today: string;
    week: string;
    outOf: string;
    explain: string;
    none: string;
    meaning: Record<WorkloadStatus, string>;
  };
  start: {
    title: string;
    intro: string;
    steps: { capacity: string; task: string; work: string };
    stepDone: string;
    capacityAction: string;
    taskAction: string;
  };
}

export const taskContent: Record<Language, TaskContent> = {
  id: {
    difficulty: {
      label: "Seberapa sulit?",
      hint: "Tugas sulit dijadwalkan lebih dulu dan dihitung lebih berat di skor beban.",
      levels: { 1: "Sangat ringan", 2: "Ringan", 3: "Sedang", 4: "Sulit", 5: "Sangat sulit" },
      short: (level) => `Kesulitan: ${level}`,
    },
    description: {
      label: "Catatan tugas (opsional)",
      placeholder: "Bab 3 sampai 5, minimal 1.500 kata",
      hint: "Tulis apa yang perlu dikerjakan supaya asisten bisa memberi saran yang lebih tepat.",
    },
    priority: {
      levels: { high: "Prioritas tinggi", medium: "Prioritas sedang", low: "Prioritas rendah" },
      reasons: {
        overdue: () => "tenggat sudah lewat",
        due_soon: (days) => (days === 1 ? "tenggat besok" : `tenggat ${days} hari lagi`),
        due_this_week: () => "tenggat minggu ini",
        hard: () => "tugasnya sulit",
      },
      none: "tenggat masih jauh",
    },
    columns: {
      todo: { title: "Belum mulai", hint: "Belum ada jam yang dikerjakan.", empty: "Tidak ada tugas yang menunggu." },
      doing: { title: "Dikerjakan", hint: "Sudah dicicil sebagian.", empty: "Belum ada tugas yang sedang dicicil." },
      done: { title: "Selesai", hint: "Keluar dari jadwal.", empty: "Tugas yang selesai pindah ke sini." },
    },
    views: { label: "Tampilan tugas", board: "Papan", list: "Daftar" },
    move: {
      toDoing: "Mulai kerjakan",
      toDone: "Tandai selesai",
      toTodo: "Belum mulai",
      reopen: "Buka lagi",
      moved: (title, column) => `${title} pindah ke ${column}.`,
      finished: (title, hours) => `${title} selesai. Sisa ${hours} dicatat sebagai kontribusimu hari ini.`,
      dropHere: "Lepas di sini",
      cardLabel: (title) => `Tugas ${title}`,
    },
    board: {
      title: "Semua",
      emphasis: "tugas.",
      intro: "Geser kartu antar kolom atau pakai tombol di kartu. Urutan dalam kolom mengikuti prioritas.",
      add: "Tambah tugas",
      leftoverDone: "Ditandai selesai lebih cepat dari perkiraan.",
      statusLabel: "Kolom",
    },
    score: {
      label: "Skor beban",
      today: "Skor beban hari ini",
      week: "Skor beban minggu ini",
      outOf: "dari 100",
      explain: "Jam kerja yang dijadwalkan dibandingkan jam luangmu, dengan tugas sulit dihitung lebih berat. 100 berarti jam luang terisi penuh tugas biasa; di atas 100 berarti terlalu berat. Jadwal sendiri tidak pernah melebihi jam luang.",
      none: "Isi jam luang di Pengaturan supaya skor bisa dihitung.",
      meaning: {
        comfortable: "Masih lega. Ada ruang untuk istirahat atau tugas mendadak.",
        busy: "Padat. Jalankan sesuai jadwal dan hindari menambah tugas baru.",
        overload: "Terlalu berat. Jam luang terisi penuh oleh tugas sulit, atau ada tugas yang tidak muat. Selipkan istirahat, geser tenggat, atau tambah jam luang.",
      },
    },
    start: {
      title: "Tiga langkah untuk mulai",
      intro: "CitiCho membagi tugas besar menjadi potongan 30 menit per hari, sebelum tenggatnya.",
      steps: {
        capacity: "Isi berapa jam luangmu per minggu.",
        task: "Tambahkan tugas pertama beserta tenggat dan perkiraan jamnya.",
        work: "Kerjakan potongan hari ini, lalu tekan Selesai dicicil.",
      },
      stepDone: "Sudah",
      capacityAction: "Isi jam luang",
      taskAction: "Tambah tugas",
    },
  },
  en: {
    difficulty: {
      label: "How hard is it?",
      hint: "Hard tasks are planned first and count heavier in the workload score.",
      levels: { 1: "Very light", 2: "Light", 3: "Average", 4: "Hard", 5: "Very hard" },
      short: (level) => `Difficulty: ${level}`,
    },
    description: {
      label: "Task notes (optional)",
      placeholder: "Chapters 3 to 5, at least 1,500 words",
      hint: "Say what needs doing so the assistant can give better advice.",
    },
    priority: {
      levels: { high: "High priority", medium: "Medium priority", low: "Low priority" },
      reasons: {
        overdue: () => "past its due date",
        due_soon: (days) => (days === 1 ? "due tomorrow" : `due in ${days} days`),
        due_this_week: () => "due this week",
        hard: () => "a hard task",
      },
      none: "due date is far away",
    },
    columns: {
      todo: { title: "Not started", hint: "No hours worked yet.", empty: "No tasks waiting." },
      doing: { title: "In progress", hint: "Partly worked through.", empty: "No task in progress yet." },
      done: { title: "Done", hint: "Out of the plan.", empty: "Finished tasks move here." },
    },
    views: { label: "Task view", board: "Board", list: "List" },
    move: {
      toDoing: "Start working",
      toDone: "Mark as done",
      toTodo: "Not started",
      reopen: "Reopen",
      moved: (title, column) => `${title} moved to ${column}.`,
      finished: (title, hours) => `${title} is done. The remaining ${hours} counts as your contribution today.`,
      dropHere: "Drop here",
      cardLabel: (title) => `Task ${title}`,
    },
    board: {
      title: "All",
      emphasis: "tasks.",
      intro: "Drag cards between columns or use the buttons on each card. Cards are ordered by priority.",
      add: "Add task",
      leftoverDone: "Marked done earlier than estimated.",
      statusLabel: "Column",
    },
    score: {
      label: "Workload score",
      today: "Today's workload score",
      week: "This week's workload score",
      outOf: "out of 100",
      explain: "Planned work compared with your free hours, with hard tasks counting heavier. 100 means your free time is full of ordinary work; above 100 is too heavy. The plan itself never goes past your free hours.",
      none: "Add your free hours in Settings so the score can be worked out.",
      meaning: {
        comfortable: "Comfortable. There is room for rest or a surprise task.",
        busy: "Busy. Stick to the plan and avoid taking on new work.",
        overload: "Too heavy. Your free time is full of hard work, or some work does not fit. Take breaks, move a due date or add free hours.",
      },
    },
    start: {
      title: "Three steps to start",
      intro: "CitiCho splits big tasks into 30-minute pieces on the days before they are due.",
      steps: {
        capacity: "Tell it how many free hours you have each week.",
        task: "Add your first task with its due date and an hour estimate.",
        work: "Do today's piece, then press Done for today.",
      },
      stepDone: "Done",
      capacityAction: "Add free hours",
      taskAction: "Add a task",
    },
  },
};

export const scheduleViewContent: Record<
  Language,
  { label: string; calendar: string; list: string; score: string; emptyWeek: string }
> = {
  id: {
    label: "Tampilan jadwal",
    calendar: "Kalender",
    list: "Daftar",
    score: "Skor beban",
    emptyWeek: "Belum ada pekerjaan yang dijadwalkan minggu ini.",
  },
  en: {
    label: "Schedule view",
    calendar: "Calendar",
    list: "List",
    score: "Workload score",
    emptyWeek: "No work is planned this week yet.",
  },
};
