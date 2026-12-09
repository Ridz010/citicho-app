import { DemoDialogProvider } from "@/features/landing/components/DemoDialog";
import BenefitsSection from "@/features/landing/sections/BenefitsSection";
import DemoSection from "@/features/landing/sections/DemoSection";
import FaqSection from "@/features/landing/sections/FaqSection";
import FeaturesSection from "@/features/landing/sections/FeaturesSection";
import HowItWorksSection from "@/features/landing/sections/HowItWorksSection";
import LandingFooter from "@/features/landing/sections/LandingFooter";
import LandingHero from "@/features/landing/sections/LandingHero";
import LandingNav from "@/features/landing/sections/LandingNav";
import ProblemSection from "@/features/landing/sections/ProblemSection";
import "@/features/landing/sections/landing-shared.css";

export default function Home() {
  return (
    <DemoDialogProvider>
      <LandingNav />
      <main className="mx-auto w-full max-w-286 px-5 sm:px-8">
        <LandingHero />
        <ProblemSection />
        <BenefitsSection />
        <HowItWorksSection />
        <FeaturesSection />
        <DemoSection />
        <FaqSection />
      </main>
      <LandingFooter />
    </DemoDialogProvider>
  );
}
