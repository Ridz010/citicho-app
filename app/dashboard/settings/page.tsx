import type { Metadata } from "next";
import { Suspense } from "react";
import PageSkeleton from "@/features/planner/components/PageSkeleton";
import SettingsView from "@/features/planner/components/SettingsView";
import { getPlannerSnapshot } from "@/features/planner/server/queries";
import SocialSettings from "@/features/social/components/SocialSettings";
import { getNotificationPreferences, getSocialContext } from "@/features/social/server/queries";
import { getPerson } from "@/features/social/server/repository";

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
  return (
    <SettingsView
      snapshot={snapshot}
      social={
        <Suspense fallback={null}>
          <SocialSlot />
        </Suspense>
      }
    />
  );
}

/** Hidden while the collaboration migration has not been run. */
async function SocialSlot() {
  const preferences = await getNotificationPreferences();
  if (preferences.status !== "ok") return null;
  const { user, supabase } = await getSocialContext();
  const me = await getPerson(supabase, user.id).catch(() => null);
  return <SocialSettings preferences={preferences.data} username={me?.username ?? null} isDemo={user.isDemo} />;
}
