import type { Metadata } from "next";
import GroupMembersView from "@/features/social/components/GroupMembersView";
import { SocialLoadNote } from "@/features/social/components/shared";
import { GroupTabPage } from "@/features/social/server/group-page";
import { getGroupSnapshot } from "@/features/social/server/queries";

export const metadata: Metadata = { title: "Anggota kelompok · CitiCho" };

export default function GroupMembersPage({ params }: PageProps<"/dashboard/streak/[id]/members">) {
  return <GroupTabPage params={params} label="Memuat anggota" render={(id) => <Members id={id} />} />;
}

async function Members({ id }: { id: string }) {
  const snapshot = await getGroupSnapshot(id);
  if (snapshot.status !== "ok") return <SocialLoadNote status={snapshot.status} />;
  return <GroupMembersView snapshot={snapshot.data} />;
}
