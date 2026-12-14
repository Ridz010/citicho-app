import type { Metadata } from "next";
import GroupWrappedView from "@/features/social/components/GroupWrappedView";
import { SocialLoadNote } from "@/features/social/components/shared";
import { GroupTabPage } from "@/features/social/server/group-page";
import { getGroupSnapshot, getGroupWrappedList } from "@/features/social/server/queries";

export const metadata: Metadata = { title: "Wrapped Bersama · CitiCho" };

export default function GroupWrappedPage({ params }: PageProps<"/dashboard/streak/[id]/wrapped">) {
  return <GroupTabPage params={params} label="Memuat Wrapped Bersama" render={(id) => <Wrapped id={id} />} />;
}

async function Wrapped({ id }: { id: string }) {
  const [snapshot, saved] = await Promise.all([getGroupSnapshot(id), getGroupWrappedList(id)]);
  if (snapshot.status !== "ok") return <SocialLoadNote status={snapshot.status} />;
  if (saved.status !== "ok") return <SocialLoadNote status={saved.status} />;
  return (
    <GroupWrappedView
      groupId={snapshot.data.group.id}
      today={snapshot.data.today}
      saved={saved.data}
      meId={snapshot.data.me.userId}
      isOwner={snapshot.data.isOwner}
    />
  );
}
