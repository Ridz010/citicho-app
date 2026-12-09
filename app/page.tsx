"use client";

import LandingNav from "@/features/landing/sections/LandingNav";
import LandingHero from "@/features/landing/sections/LandingHero";
import { DemoDialogProvider } from "@/features/landing/components/DemoDialog";
import { getNavigation } from "@/features/landing/navigation";
import { usePreferences } from "@/features/landing/preferences";
import BenefitsBento from "@/features/landing/BenefitsBento";
import { MarkerStroke } from "@/features/landing/InkMarks";

export default function Home() {
  const { language } = usePreferences();
  const { topics, account } = getNavigation(language);
  const benefits = topics.find((topic) => topic.id === "manfaat")!;
  return (
    <DemoDialogProvider>
      <LandingNav />
      <main className="mx-auto w-full max-w-[1144px] px-5 pb-14 sm:px-8">
        {[...topics.filter((topic) => topic.id !== benefits.id), account].map(
          (topic) => (
            <section
              key={topic.id}
              id={topic.id}
              tabIndex={-1}
              aria-labelledby={topic.id + "-judul"}
              className="my-10 hidden max-w-xl scroll-mt-8 rounded-sm target:block"
            >
              <h2 id={topic.id + "-judul"} className="text-2xl font-bold">
                {topic.label}
              </h2>
              <p className="mt-3 leading-relaxed">{topic.description}</p>
            </section>
          ),
        )}
        <LandingHero />
        <section
          id={benefits.id}
          tabIndex={-1}
          className="hero-destination"
          aria-labelledby="manfaat-judul"
        >
          <div className="benefits-heading">
            <div>
              <p className="benefits-tab">{benefits.label}</p>
              <h2 id="manfaat-judul">
                {language === "en" ? "One report," : "Satu laporan,"}{" "}
                <span>
                  {language === "en" ? "three sessions." : "tiga sesi."}
                  <MarkerStroke />
                </span>
              </h2>
            </div>
            <p className="benefits-caption">
              {language === "en"
                ? "Say your report takes six hours. Here’s how you could spread that work across the days before Friday."
                : "Misalnya, laporanmu butuh enam jam. Begini caranya membagi waktu sebelum dikumpulkan Jumat."}
            </p>
          </div>
          <BenefitsBento language={language} />
        </section>
      </main>
    </DemoDialogProvider>
  );
}
