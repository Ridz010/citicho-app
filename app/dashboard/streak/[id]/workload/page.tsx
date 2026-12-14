import type { Metadata } from "next";
import GroupWorkloadView from "@/features/social/components/GroupWorkloadView";
import { SocialLoadNote } from "@/features/social/components/shared";
import { GroupTabPage } from "@/features/social/server/group-page";
import { getGroupWorkload } from "@/features/social/server/workload";
import { groupTabRoute } from "@/lib/routes";

export const metadata: Metadata = { title: "Peta Beban kelompok · CitiCho" };

export default function GroupWorkloadPage({ params }: PageProps<"/dashboard/streak/[id]/workload">) {
  return <GroupTabPage params={params} label="Memuat Peta Beban" render={(id) => <Workload id={id} />} />;
}

async function Workload({ id }: { id: string }) {
  const workload = await getGroupWorkload(id);
  if (workload.status !== "ok") return <SocialLoadNote status={workload.status} />;
  return <GroupWorkloadView workload={workload.data} settingsHref={groupTabRoute(id, "settings")} />;
}
