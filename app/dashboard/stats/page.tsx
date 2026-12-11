import type { Metadata } from "next";
import { Suspense } from "react";
import PageSkeleton from "@/features/planner/components/PageSkeleton";
import StatsView from "@/features/planner/components/StatsView";
import { getPlannerSnapshot } from "@/features/planner/server/queries";

export const metadata: Metadata = { title: "Statistik · CitiCho" };

export default function StatsPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Memuat statistik" />}>
      <StatsContent />
    </Suspense>
  );
}

async function StatsContent() {
  const snapshot = await getPlannerSnapshot();
  return <StatsView snapshot={snapshot} />;
}
