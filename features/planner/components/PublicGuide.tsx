"use client";

import Link from "next/link";
import { PiArrowLeftBold } from "react-icons/pi";
import BrandLogo from "@/components/BrandLogo";
import PreferenceButtons from "@/components/PreferenceButtons";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import GuideView from "./GuideView";

const copy = {
  id: { back: "Kembali ke beranda", start: "Coba dashboard", home: "CitiCho · Beranda" },
  en: { back: "Back to home", start: "Try the dashboard", home: "CitiCho · Home" },
} as const;

/** The guide outside the app: a slim bar back to the landing page and into the dashboard. */
export default function PublicGuide() {
  const text = copy[useLanguage()];
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-20 border-b-2 border-foreground bg-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-2 sm:px-8">
          <Link href={routes.home} aria-label={text.home} className="inline-flex min-h-11 items-center">
            <BrandLogo width={120} height={32} />
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <PreferenceButtons />
            <Button asChild variant="ghost" className="min-h-11">
              <Link href={routes.home}>
                <PiArrowLeftBold aria-hidden />
                {text.back}
              </Link>
            </Button>
            <Button asChild variant="secondary" className="min-h-11">
              <Link href={routes.dashboard}>{text.start}</Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
        <GuideView />
      </main>
    </div>
  );
}
