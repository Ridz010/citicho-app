import type { Metadata } from "next";
import { Suspense } from "react";
import PageSkeleton from "@/features/planner/components/PageSkeleton";
import TaskDetailView from "@/features/planner/components/TaskDetailView";
import { getPlannerSnapshot } from "@/features/planner/server/queries";

export const metadata: Metadata = { title: "Ruang fokus · CitiCho" };

/**
 * The focus page of one task. The id is runtime data under Cache Components,
 * so it is read inside the Suspense boundary together with the snapshot.
 */
export default function TaskPage({ params }: PageProps<"/dashboard/deadlines/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton label="Memuat tugas" />}>
      {params.then(({ id }) => (
        <TaskContent id={id} />
      ))}
    </Suspense>
  );
}

async function TaskContent({ id }: { id: string }) {
  const snapshot = await getPlannerSnapshot();
  return <TaskDetailView snapshot={snapshot} taskId={decodeURIComponent(id)} />;
}
