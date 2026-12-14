import type { Metadata } from "next";
import { Suspense } from "react";
import PageSkeleton from "@/features/planner/components/PageSkeleton";
import TodayView from "@/features/planner/components/TodayView";
import { getPlannerSnapshot } from "@/features/planner/server/queries";
import SocialTodayCard from "@/features/social/components/SocialTodayCard";
import { getSocialHome } from "@/features/social/server/queries";

export const metadata: Metadata = { title: "Hari ini · CitiCho" };

export default function TodayPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Memuat jadwal hari ini" />}>
      <TodayContent />
    </Suspense>
  );
}

async function TodayContent() {
  const snapshot = await getPlannerSnapshot();
  return (
    <TodayView
      snapshot={snapshot}
      social={
        // Streams in on its own, so friends' data never holds up today's plan.
        <Suspense fallback={null}>
          <SocialSlot />
        </Suspense>
      }
    />
  );
}

async function SocialSlot() {
  return <SocialTodayCard home={await getSocialHome()} />;
}
