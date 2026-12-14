import type { Metadata } from "next";
import GroupChat from "@/features/social/components/GroupChat";
import { SocialLoadNote } from "@/features/social/components/shared";
import { GroupTabPage } from "@/features/social/server/group-page";
import { getGroupChat, getGroupSnapshot } from "@/features/social/server/queries";

export const metadata: Metadata = { title: "Obrolan kelompok · CitiCho" };

export default function GroupChatPage({ params }: PageProps<"/dashboard/streak/[id]/chat">) {
  return <GroupTabPage params={params} label="Memuat obrolan" render={(id) => <Chat id={id} />} />;
}

async function Chat({ id }: { id: string }) {
  const [snapshot, chat] = await Promise.all([getGroupSnapshot(id), getGroupChat(id)]);
  if (snapshot.status !== "ok") return <SocialLoadNote status={snapshot.status} />;
  if (chat.status !== "ok") return <SocialLoadNote status={chat.status} />;
  return (
    <GroupChat
      groupId={snapshot.data.group.id}
      initial={chat.data}
      members={snapshot.data.members}
      meId={snapshot.data.me.userId}
      isOwner={snapshot.data.isOwner}
    />
  );
}
