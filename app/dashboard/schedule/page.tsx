import type { Metadata } from "next";
import { Suspense } from "react";
import PageSkeleton from "@/features/planner/components/PageSkeleton";
import ScheduleView from "@/features/planner/components/ScheduleView";
import { getPlannerSnapshot } from "@/features/planner/server/queries";

export const metadata: Metadata = { title: "Jadwal Cicil · CitiCho" };

export default function SchedulePage() {
  return (
    <Suspense fallback={<PageSkeleton label="Memuat jadwal cicil" />}>
      <ScheduleContent />
    </Suspense>
  );
}

async function ScheduleContent() {
  const snapshot = await getPlannerSnapshot();
  return <ScheduleView snapshot={snapshot} />;
}
