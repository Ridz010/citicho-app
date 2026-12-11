import type { Metadata } from "next";
import { Suspense } from "react";
import DeadlinesView from "@/features/planner/components/DeadlinesView";
import PageSkeleton from "@/features/planner/components/PageSkeleton";
import { getPlannerSnapshot } from "@/features/planner/server/queries";

export const metadata: Metadata = { title: "Tenggat · CitiCho" };

export default function DeadlinesPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Memuat tenggat" />}>
      <DeadlinesContent />
    </Suspense>
  );
}

async function DeadlinesContent() {
  const snapshot = await getPlannerSnapshot();
  return <DeadlinesView snapshot={snapshot} />;
}
