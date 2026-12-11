import type { Metadata } from "next";
import { Suspense } from "react";
import PageSkeleton from "@/features/planner/components/PageSkeleton";
import WrappedView from "@/features/planner/components/WrappedView";
import { getPlannerSnapshot } from "@/features/planner/server/queries";

export const metadata: Metadata = { title: "Wrapped · CitiCho" };

export default function WrappedPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Memuat rekap" />}>
      <WrappedContent />
    </Suspense>
  );
}

async function WrappedContent() {
  const snapshot = await getPlannerSnapshot();
  return <WrappedView snapshot={snapshot} />;
}
