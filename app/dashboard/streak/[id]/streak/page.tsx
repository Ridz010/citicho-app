import type { Metadata } from "next";
import GroupStreakView from "@/features/social/components/GroupStreakView";
import { SocialLoadNote } from "@/features/social/components/shared";
import { GroupTabPage } from "@/features/social/server/group-page";
import { getGroupSnapshot } from "@/features/social/server/queries";

export const metadata: Metadata = { title: "Streak kelompok · CitiCho" };

export default function GroupStreakPage({ params }: PageProps<"/dashboard/streak/[id]/streak">) {
  return <GroupTabPage params={params} label="Memuat streak kelompok" render={(id) => <Streak id={id} />} />;
}

async function Streak({ id }: { id: string }) {
  const snapshot = await getGroupSnapshot(id);
  if (snapshot.status !== "ok") return <SocialLoadNote status={snapshot.status} />;
  return <GroupStreakView snapshot={snapshot.data} />;
}
