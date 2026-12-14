import type { Metadata } from "next";
import GroupOverview from "@/features/social/components/GroupOverview";
import { SocialLoadNote } from "@/features/social/components/shared";
import { GroupTabPage } from "@/features/social/server/group-page";
import { getGroupSnapshot, getGroupTasks, getSocialContext } from "@/features/social/server/queries";
import { getLatestAnnouncement } from "@/features/social/server/repository";

export const metadata: Metadata = { title: "Kelompok · CitiCho" };

export default function GroupOverviewPage({ params }: PageProps<"/dashboard/streak/[id]">) {
  return <GroupTabPage params={params} label="Memuat kelompok" render={(id) => <Overview id={id} />} />;
}

async function Overview({ id }: { id: string }) {
  const [snapshot, tasks] = await Promise.all([getGroupSnapshot(id), getGroupTasks(id)]);
  if (snapshot.status !== "ok") return <SocialLoadNote status={snapshot.status} />;
  const { supabase } = await getSocialContext();
  const latest = await getLatestAnnouncement(supabase, snapshot.data.group.id).catch(() => null);
  // Missing before the group tasks migration: the card is simply left out.
  const taskList = tasks.status === "ok" ? tasks.data : null;
  const sender = snapshot.data.members.find((member) => member.userId === latest?.senderId);
  return (
    <GroupOverview
      snapshot={snapshot.data}
      tasks={taskList}
      announcement={latest ? { body: latest.body, senderName: sender?.displayName ?? "", createdAt: latest.createdAt } : null}
    />
  );
}
