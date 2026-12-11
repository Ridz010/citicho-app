import type { Metadata } from "next";
import { Suspense } from "react";
import ConsultView from "@/features/assistant/components/ConsultView";
import { getConversation } from "@/features/assistant/server/messages";
import PageSkeleton from "@/features/planner/components/PageSkeleton";
import { getPlannerSnapshot } from "@/features/planner/server/queries";

export const metadata: Metadata = { title: "Tanya asisten · CitiCho" };

export default function AssistantPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Memuat percakapan" />}>
      <AssistantContent />
    </Suspense>
  );
}

async function AssistantContent() {
  const [snapshot, messages] = await Promise.all([getPlannerSnapshot(), getConversation()]);
  return <ConsultView messages={messages} isDemo={snapshot.account.isDemo} hasTasks={snapshot.deadlines.length > 0} />;
}
