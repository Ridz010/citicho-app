import { Suspense } from "react";
import LandingSession from "@/features/auth/components/LandingSession";
import LandingBackdrop from "@/features/landing/components/LandingBackdrop";
import LandingRails from "@/features/landing/components/LandingRails";
import ClosingSection from "@/features/landing/sections/ClosingSection";
import PaperPlaneFlight from "@/features/landing/components/PaperPlaneFlight";
import BenefitsSection from "@/features/landing/sections/BenefitsSection";
import DemoSection from "@/features/landing/sections/DemoSection";
import FaqSection from "@/features/landing/sections/FaqSection";
import FeaturesSection from "@/features/landing/sections/FeaturesSection";
import HowItWorksSection from "@/features/landing/sections/HowItWorksSection";
import LandingFooter from "@/features/landing/sections/LandingFooter";
import LandingHero from "@/features/landing/sections/LandingHero";
import LandingNav from "@/features/landing/sections/LandingNav";
import ProblemSection from "@/features/landing/sections/ProblemSection";
import TogetherSection from "@/features/landing/sections/TogetherSection";
import "@/features/landing/sections/landing-shared.css";

export default function Home() {
  return (
    <>
      {/* The only per-request part of the page: who is signed in, for the CTA labels. */}
      <Suspense fallback={null}>
        <LandingSession />
      </Suspense>
      <LandingBackdrop />
      <LandingRails />
      <LandingNav />
      <main className="mx-auto w-full max-w-286 px-5 sm:px-8">
        <PaperPlaneFlight>
          <LandingHero />
          <ProblemSection />
          <BenefitsSection />
        </PaperPlaneFlight>
        <HowItWorksSection />
        <FeaturesSection />
        <TogetherSection />
        <DemoSection />
        <FaqSection />
        <ClosingSection />
      </main>
      <LandingFooter />
    </>
  );
}
