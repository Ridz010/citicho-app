import type { Metadata } from "next";
import { Suspense } from "react";
import PageSkeleton from "@/features/planner/components/PageSkeleton";
import SettingsView from "@/features/planner/components/SettingsView";
import { getPlannerSnapshot } from "@/features/planner/server/queries";

export const metadata: Metadata = { title: "Pengaturan · CitiCho" };

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Memuat pengaturan" />}>
      <SettingsContent />
    </Suspense>
  );
}

async function SettingsContent() {
  const snapshot = await getPlannerSnapshot();
  return <SettingsView snapshot={snapshot} />;
}
