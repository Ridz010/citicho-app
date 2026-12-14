import type { Metadata } from "next";
import GroupTasksView, { TasksUnavailable } from "@/features/social/components/GroupTasksView";
import { SocialLoadNote } from "@/features/social/components/shared";
import { GroupTabPage } from "@/features/social/server/group-page";
import { getGroupSnapshot, getGroupTasks } from "@/features/social/server/queries";

export const metadata: Metadata = { title: "Tugas Kelompok · CitiCho" };

export default function GroupTasksPage({ params }: PageProps<"/dashboard/streak/[id]/tasks">) {
  return <GroupTabPage params={params} label="Memuat tugas kelompok" render={(id) => <Tasks id={id} />} />;
}

async function Tasks({ id }: { id: string }) {
  const [snapshot, tasks] = await Promise.all([getGroupSnapshot(id), getGroupTasks(id)]);
  if (snapshot.status !== "ok") return <SocialLoadNote status={snapshot.status} />;
  if (tasks.status === "unavailable") return <TasksUnavailable />;
  if (tasks.status !== "ok") return <SocialLoadNote status={tasks.status} />;
  return <GroupTasksView snapshot={snapshot.data} tasks={tasks.data} />;
}
