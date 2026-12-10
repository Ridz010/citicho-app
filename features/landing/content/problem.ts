import type { Localized } from "./localized";

export interface ProblemDay {
  day: string;
  tasks: string[];
}

export interface ProblemContent {
  label: string;
  statement: string;
  weekTitle: string;
  sampleLabel: string;
  emptyLabel: string;
  days: ProblemDay[];
  note: string;
}

export const problemContent: Localized<ProblemContent> = {
  id: {
    label: "Masalahnya",
    statement:
      "Tenggat jarang datang sendirian. Laporan, kuis, dan tugas kelompok jatuh di minggu yang sama, lalu semuanya dikerjakan semalam sebelum dikumpulkan.",
    weekTitle: "Minggu ini, tanpa dicicil",
    sampleLabel: "Contoh",
    emptyLabel: "kosong",
    days: [
      { day: "Sen", tasks: [] },
      { day: "Sel", tasks: [] },
      { day: "Rab", tasks: [] },
      { day: "Kam", tasks: ["Kuis Statistika"] },
      { day: "Jum", tasks: ["Laporan Basis Data", "Proyek kelompok"] },
    ],
    note: "Tiga hari kosong, lalu semuanya menumpuk di dua malam terakhir.",
  },
  en: {
    label: "The problem",
    statement:
      "Deadlines rarely come alone. A report, a quiz and a group project land in the same week, and all of it gets done the night before.",
    weekTitle: "This week, not split",
    sampleLabel: "Example",
    emptyLabel: "empty",
    days: [
      { day: "Mon", tasks: [] },
      { day: "Tue", tasks: [] },
      { day: "Wed", tasks: [] },
      { day: "Thu", tasks: ["Statistics quiz"] },
      { day: "Fri", tasks: ["Database report", "Group project"] },
    ],
    note: "Three empty days, then everything piles onto the last two nights.",
  },
};
