import { sectionIds, type Localized, type SectionId } from "./localized";

export type NavigationTone = "accent" | "paper" | "comfortable" | "surface";

export interface NavigationLink {
  id: SectionId;
  label: string;
  hint: string;
  tone: NavigationTone;
}

export interface NavigationContent {
  ariaLabel: string;
  homeLabel: string;
  closeLabel: string;
  accountLabel: string;
  /** Shown instead of accountLabel when the visitor is already signed in. */
  dashboardLabel: string;
  toDarkTheme: string;
  toLightTheme: string;
  switchLanguage: string;
  otherLanguageCode: string;
  links: NavigationLink[];
}

export const navigationContent: Localized<NavigationContent> = {
  id: {
    ariaLabel: "Navigasi utama",
    homeLabel: "CitiCho · Beranda",
    closeLabel: "Tutup",
    accountLabel: "Masuk / Daftar",
    dashboardLabel: "Buka Dashboard",
    toDarkTheme: "Pakai mode gelap",
    toLightTheme: "Pakai mode terang",
    switchLanguage: "Ganti ke bahasa Inggris",
    otherLanguageCode: "EN",
    links: [
      {
        id: sectionIds.benefits,
        label: "Manfaat",
        hint: "Satu laporan, tiga sesi",
        tone: "accent",
      },
      {
        id: sectionIds.howItWorks,
        label: "Cara Kerja",
        hint: "Dari satu tenggat ke jadwal",
        tone: "paper",
      },
      {
        id: sectionIds.features,
        label: "Fitur",
        hint: "Jadwal, roadmap, sesi fokus",
        tone: "comfortable",
      },
      {
        id: sectionIds.together,
        label: "Bersama",
        hint: "Teman, kelompok, tugas bareng",
        tone: "accent",
      },
      {
        id: sectionIds.faq,
        label: "FAQ",
        hint: "Berkas, akun demo, perkiraan jam",
        tone: "surface",
      },
    ],
  },
  en: {
    ariaLabel: "Main navigation",
    homeLabel: "CitiCho · Home",
    closeLabel: "Close",
    accountLabel: "Log in / Sign up",
    dashboardLabel: "Open Dashboard",
    toDarkTheme: "Use dark mode",
    toLightTheme: "Use light mode",
    switchLanguage: "Switch to Indonesian",
    otherLanguageCode: "ID",
    links: [
      {
        id: sectionIds.benefits,
        label: "Benefits",
        hint: "One report, three sessions",
        tone: "accent",
      },
      {
        id: sectionIds.howItWorks,
        label: "How it works",
        hint: "From one deadline to a plan",
        tone: "paper",
      },
      {
        id: sectionIds.features,
        label: "Features",
        hint: "Plan, roadmap, focus sessions",
        tone: "comfortable",
      },
      {
        id: sectionIds.together,
        label: "Together",
        hint: "Friends, groups, shared tasks",
        tone: "accent",
      },
      {
        id: sectionIds.faq,
        label: "FAQ",
        hint: "Files, demo account, estimates",
        tone: "surface",
      },
    ],
  },
};

export const trackedSectionIds: readonly SectionId[] = [
  sectionIds.home,
  ...navigationContent.id.links.map((link) => link.id),
];
