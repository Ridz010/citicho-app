import type { Metadata } from "next";
import { Suspense } from "react";
import PageSkeleton from "@/features/planner/components/PageSkeleton";
import { previewInviteLink } from "@/features/social/actions";
import InviteLinkView from "@/features/social/components/InviteLinkView";

export const metadata: Metadata = { title: "Undangan kelompok · CitiCho", robots: { index: false } };

/**
 * Invitation link. Signed-out visitors never reach this page: the proxy
 * sends them to log in (or sign up) with ?next= pointing back here.
 */
export default function InvitePage({ params }: PageProps<"/dashboard/invite/[token]">) {
  return (
    <Suspense fallback={<PageSkeleton label="Memuat undangan" />}>
      {params.then(({ token }) => (
        <Invite token={decodeURIComponent(token)} />
      ))}
    </Suspense>
  );
}

async function Invite({ token }: { token: string }) {
  const preview = await previewInviteLink({ token });
  return <InviteLinkView token={token} preview={preview} />;
}
