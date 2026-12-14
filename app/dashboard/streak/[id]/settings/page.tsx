import type { Metadata } from "next";
import GroupSettingsView from "@/features/social/components/GroupSettingsView";
import { SocialLoadNote } from "@/features/social/components/shared";
import { GroupTabPage } from "@/features/social/server/group-page";
import { getGroupSnapshot } from "@/features/social/server/queries";

export const metadata: Metadata = { title: "Pengaturan kelompok · CitiCho" };

export default function GroupSettingsPage({ params }: PageProps<"/dashboard/streak/[id]/settings">) {
  return <GroupTabPage params={params} label="Memuat pengaturan kelompok" render={(id) => <Settings id={id} />} />;
}

async function Settings({ id }: { id: string }) {
  const snapshot = await getGroupSnapshot(id);
  if (snapshot.status !== "ok") return <SocialLoadNote status={snapshot.status} />;
  return <GroupSettingsView snapshot={snapshot.data} />;
}
