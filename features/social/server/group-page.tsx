import "server-only";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { SkeletonBlock } from "@/features/planner/components/primitives";

/** Loading state of one group tab, under the group header. */
export function TabSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <SkeletonBlock className="h-72" />
      <div className="grid gap-6">
        <SkeletonBlock className="h-32" />
        <SkeletonBlock className="h-32" />
      </div>
    </div>
  );
}

/**
 * Reads the group id (runtime data under Cache Components) inside a
 * Suspense boundary and hands it to the tab's content.
 */
export function GroupTabPage({
  params,
  label,
  render,
}: {
  params: Promise<{ id: string }>;
  label: string;
  render: (groupId: string) => ReactNode;
}) {
  return <Suspense fallback={<TabSkeleton label={label} />}>{params.then(({ id }) => render(decodeURIComponent(id)))}</Suspense>;
}
