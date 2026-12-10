import type { Metadata } from "next";
import { Suspense } from "react";
import PageSkeleton from "@/features/planner/components/PageSkeleton";
import TodayView from "@/features/planner/components/TodayView";
import { getPlannerSnapshot } from "@/features/planner/server/queries";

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
  return <TodayView snapshot={snapshot} />;
}
