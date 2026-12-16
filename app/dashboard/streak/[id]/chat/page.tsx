import type { Metadata } from "next";
import GroupChat from "@/features/social/components/GroupChat";
import { SocialLoadNote } from "@/features/social/components/shared";
import { getPlannerSnapshot } from "@/features/planner/server/queries";
import { GroupTabPage } from "@/features/social/server/group-page";
import { getGroupChat, getGroupSnapshot } from "@/features/social/server/queries";

export const metadata: Metadata = { title: "Obrolan kelompok · CitiCho" };

export default function GroupChatPage({ params }: PageProps<"/dashboard/streak/[id]/chat">) {
  return <GroupTabPage params={params} label="Memuat obrolan" render={(id) => <Chat id={id} />} />;
}

async function Chat({ id }: { id: string }) {
  const [snapshot, chat, planner] = await Promise.all([getGroupSnapshot(id), getGroupChat(id), getPlannerSnapshot()]);
  if (snapshot.status !== "ok") return <SocialLoadNote status={snapshot.status} />;
  if (chat.status !== "ok") return <SocialLoadNote status={chat.status} />;
  // The caller's own numbers, so the share buttons know when there is nothing to share.
  const todayEntries = planner.progress.filter((entry) => entry.loggedOn === planner.today);
  return (
    <GroupChat
      groupId={snapshot.data.group.id}
      initial={chat.data}
      members={snapshot.data.members}
      meId={snapshot.data.me.userId}
      isOwner={snapshot.data.isOwner}
      progress={{
        todayMinutes: Math.max(0, todayEntries.reduce((sum, entry) => sum + entry.minutes, 0)),
        sessions: todayEntries.filter((entry) => entry.source === "focus" && entry.minutes > 0).length,
        streak: planner.streak.current,
        best: planner.streak.longest,
      }}
    />
  );
}
