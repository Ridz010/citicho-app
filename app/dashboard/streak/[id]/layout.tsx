import { Suspense } from "react";
import { SkeletonBlock } from "@/features/planner/components/primitives";
import GroupHeader from "@/features/social/components/GroupHeader";
import { getGroupSnapshot } from "@/features/social/server/queries";

/**
 * Shell of every group page: the header with the group sub-navigation stays
 * while the tabs change. The group is read behind Suspense (runtime data).
 */
export default function GroupLayout({ children, params }: LayoutProps<"/dashboard/streak/[id]">) {
  return (
    <div className="app-page">
      <Suspense fallback={<SkeletonBlock className="h-36" />}>
        {params.then(({ id }) => (
          <GroupHeaderSlot id={decodeURIComponent(id)} />
        ))}
      </Suspense>
      {children}
    </div>
  );
}

async function GroupHeaderSlot({ id }: { id: string }) {
  const snapshot = await getGroupSnapshot(id);
  // The tab itself explains a missing group or an unavailable database.
  if (snapshot.status !== "ok") return null;
  const { group, streak, isDemo, members } = snapshot.data;
  return (
    <GroupHeader
      groupId={group.id}
      name={group.name}
      description={group.description}
      streak={streak?.current ?? 0}
      status={streak ? streak.status : members.length < 2 ? "solo" : "starting"}
      isDemo={isDemo}
    />
  );
}
