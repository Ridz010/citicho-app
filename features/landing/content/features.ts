import type { WorkloadStatus } from "@/lib/workload";
import type { Localized } from "./localized";

export type FeatureId = "plan" | "map" | "simulator" | "demo";

export interface FeatureEntry {
  id: FeatureId;
  name: string;
  description: string;
}

export interface HeatmapWeek {
  label: string;
  status: WorkloadStatus | "hidden";
}

export interface FeaturesContent {
  label: string;
  headingLead: string;
  headingEmphasis: string;
  buildNote: string;
  sampleLabel: string;
  entries: FeatureEntry[];
  status: Record<WorkloadStatus, string>;
  plan: { day: string; task: string; hours: string; cells: number }[];
  planLeftover: string;
  map: {
    caption: string;
    weeks: HeatmapWeek[];
    hiddenLabel: string;
    hiddenShort: string;
  };
  simulator: {
    before: string;
    after: string;
    week: string;
    proposal: string;
  };
  demoAction: string;
}

export const featuresContent: Localized<FeaturesContent> = {
  id: {
    label: "Fitur",
    headingLead: "Empat halaman yang akan kamu",
    headingEmphasis: "buka.",
    buildNote:
      "Aplikasi CitiCho masih dibangun. Pratinjau di bawah memakai data simulasi; Ruang Demo sudah bisa dicoba.",
    sampleLabel: "Data simulasi",
    entries: [
      {
        id: "plan",
        name: "Jadwal Cicil",
        description:
          "Setiap tenggat dipecah per hari sesuai waktu luangmu. Bagian yang belum muat ditampilkan terpisah, tidak disembunyikan.",
      },
      {
        id: "map",
        name: "Peta Beban",
        description:
          "Untuk kelas atau tim: beban gabungan per minggu. Minggu dengan kurang dari lima kontributor tidak ditampilkan, supaya beban satu orang tidak bisa ditebak.",
      },
      {
        id: "simulator",
        name: "Simulator Tanggal",
        description:
          "Pengelola ruang mencoba tanggal baru dan membandingkan minggu sebelum dan sesudahnya. Hasilnya disimpan sebagai usulan; tenggat asli tetap berlaku.",
      },
      {
        id: "demo",
        name: "Ruang Demo",
        description:
          "Coba hitungan beban tanpa membuat akun. Semua angka di dalamnya berlabel data simulasi.",
      },
    ],
    status: { comfortable: "Lega", busy: "Padat", overload: "Overload" },
    plan: [
      { day: "Sen", task: "Basis Data", hours: "2 j", cells: 4 },
      { day: "Sel", task: "Statistika", hours: "1,5 j", cells: 3 },
      { day: "Rab", task: "Basis Data", hours: "2 j", cells: 4 },
    ],
    planLeftover: "Belum dapat tempat: 1 jam",
    map: {
      caption: "Ruang Kelas 3B, enam minggu",
      hiddenLabel: "* Data belum cukup (minimal 5 kontributor)",
      hiddenShort: "Tertutup*",
      weeks: [
        { label: "Mg 1", status: "comfortable" },
        { label: "Mg 2", status: "busy" },
        { label: "Mg 3", status: "overload" },
        { label: "Mg 4", status: "hidden" },
        { label: "Mg 5", status: "busy" },
        { label: "Mg 6", status: "comfortable" },
      ],
    },
    simulator: {
      before: "Sebelum",
      after: "Sesudah",
      week: "Minggu 3",
      proposal: "Usulan menunggu",
    },
    demoAction: "Coba Ruang Demo",
  },
  en: {
    label: "Features",
    headingLead: "Four pages you’ll actually",
    headingEmphasis: "open.",
    buildNote:
      "The CitiCho app is still being built. The previews below use simulated data; the demo room already works.",
    sampleLabel: "Simulated data",
    entries: [
      {
        id: "plan",
        name: "Installment plan",
        description:
          "Each deadline is split across days to fit your free time. Anything that doesn’t fit is shown on its own, not hidden.",
      },
      {
        id: "map",
        name: "Workload map",
        description:
          "For a class or team: combined load per week. Weeks with fewer than five contributors stay hidden, so no one’s load can be guessed.",
      },
      {
        id: "simulator",
        name: "Date simulator",
        description:
          "Room managers try a new date and compare the weeks before and after. The result is saved as a proposal; the original deadline still stands.",
      },
      {
        id: "demo",
        name: "Demo room",
        description:
          "Try the workload maths without an account. Every number inside is labelled as simulated.",
      },
    ],
    status: { comfortable: "Comfortable", busy: "Busy", overload: "Overload" },
    plan: [
      { day: "Mon", task: "Databases", hours: "2 h", cells: 4 },
      { day: "Tue", task: "Statistics", hours: "1.5 h", cells: 3 },
      { day: "Wed", task: "Databases", hours: "2 h", cells: 4 },
    ],
    planLeftover: "Still needs a slot: 1 hour",
    map: {
      caption: "Class 3B room, six weeks",
      hiddenLabel: "* Not enough data (at least 5 contributors)",
      hiddenShort: "Hidden*",
      weeks: [
        { label: "Wk 1", status: "comfortable" },
        { label: "Wk 2", status: "busy" },
        { label: "Wk 3", status: "overload" },
        { label: "Wk 4", status: "hidden" },
        { label: "Wk 5", status: "busy" },
        { label: "Wk 6", status: "comfortable" },
      ],
    },
    simulator: {
      before: "Before",
      after: "After",
      week: "Week 3",
      proposal: "Proposal pending",
    },
    demoAction: "Try the demo room",
  },
};
