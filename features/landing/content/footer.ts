import { navigationContent } from "./navigation";
import { sectionIds, type Localized, type SectionId } from "./localized";

export interface FooterLink {
  id: SectionId;
  label: string;
}

export interface FooterContent {
  closingLine: string;
  navLabel: string;
  links: FooterLink[];
  backToTop: string;
  wordmarkLabel: string;
  touchHint: string;
  credit: string;
}

function withDemo(language: keyof typeof navigationContent, demoLabel: string) {
  const links: FooterLink[] = navigationContent[language].links.map(
    ({ id, label }) => ({ id, label }),
  );
  return [
    ...links.slice(0, 3),
    { id: sectionIds.demo, label: demoLabel },
    ...links.slice(3),
  ];
}

export const footerContent: Localized<FooterContent> = {
  id: {
    closingLine: "Mulai dari tenggat yang paling dekat.",
    navLabel: "Navigasi bawah",
    links: withDemo("id", "Akun demo"),
    backToTop: "Kembali ke atas",
    wordmarkLabel: "CitiCho",
    touchHint: "Sentuh atau arahkan kursor ke selnya.",
    credit:
      "CitiCho membagi tugas jadi cicilan kecil yang muat di waktu luangmu.",
  },
  en: {
    closingLine: "Start with the deadline that is closest.",
    navLabel: "Footer navigation",
    links: withDemo("en", "Demo account"),
    backToTop: "Back to top",
    wordmarkLabel: "CitiCho",
    touchHint: "Touch or point at the cells.",
    credit:
      "CitiCho splits assignments into small sessions that fit your free time.",
  },
};
