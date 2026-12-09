"use client";

import LandingNav from "@/features/landing/sections/LandingNav";
import LandingHero from "@/features/landing/sections/LandingHero";
import ProblemSection from "@/features/landing/sections/ProblemSection";
import BenefitsSection from "@/features/landing/sections/BenefitsSection";
import HowItWorksSection from "@/features/landing/sections/HowItWorksSection";
import FeaturesSection from "@/features/landing/sections/FeaturesSection";
import DemoSection from "@/features/landing/sections/DemoSection";
import { DemoDialogProvider } from "@/features/landing/components/DemoDialog";
import { getNavigation } from "@/features/landing/navigation";
import { usePreferences } from "@/features/landing/preferences";
import "@/features/landing/sections/landing-shared.css";

export default function Home() {
  const { language } = usePreferences();
  const { topics, account } = getNavigation(language);
  return (
    <DemoDialogProvider>
      <LandingNav />
      <main className="mx-auto w-full max-w-286 px-5 pb-14 sm:px-8">
        {[...topics.filter((topic) => topic.id === "faq"), account].map(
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
        <ProblemSection />
        <BenefitsSection />
        <HowItWorksSection />
        <FeaturesSection />
        <DemoSection />
      </main>
    </DemoDialogProvider>
  );
}
