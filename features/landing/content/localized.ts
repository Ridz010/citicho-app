import type { Language } from "@/lib/preferences";

export type Localized<Content> = Record<Language, Content>;

export const sectionIds = {
  home: "beranda",
  problem: "masalah",
  benefits: "manfaat",
  howItWorks: "cara-kerja",
  features: "fitur",
  demo: "demo",
  faq: "faq",
  accountQuestion: "faq-akun",
} as const;

export type SectionId = (typeof sectionIds)[keyof typeof sectionIds];
