import type { Metadata } from "next";
import { Suspense } from "react";
import PageSkeleton from "@/features/planner/components/PageSkeleton";
import { getPlannerSnapshot } from "@/features/planner/server/queries";
import SocialHomeView from "@/features/social/components/SocialHomeView";
import { getSocialHome } from "@/features/social/server/queries";

export const metadata: Metadata = { title: "Streak bersama · CitiCho" };

export default function SocialStreakPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Memuat streak bersama" />}>
      <SocialContent />
    </Suspense>
  );
}

async function SocialContent() {
  const [planner, home] = await Promise.all([getPlannerSnapshot(), getSocialHome()]);
  return <SocialHomeView home={home} personalStreak={planner.streak.current} />;
}
