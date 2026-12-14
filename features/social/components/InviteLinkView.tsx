"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyNote } from "@/features/planner/components/primitives";
import { useLanguage } from "@/lib/preferences";
import { circleRoute, routes } from "@/lib/routes";
import { joinWithLink } from "../actions";
import { socialContent, socialError } from "../content";
import type { SharingLevel } from "../domain/group";
import type { LinkPreview } from "../server/repository";
import { TogetherDoodle } from "./illustrations";
import { SharingPicker, linkClass } from "./shared";

/**
 * An invitation link, opened by someone signed in (the proxy sends everyone
 * else to log in or sign up first and back here afterwards). The server
 * checks the token, its expiry and revocation again when they join.
 */
export default function InviteLinkView({ token, preview }: { token: string; preview: LinkPreview | null }) {
  const language = useLanguage();
  const content = socialContent[language].invite;
  const router = useRouter();
  const [sharing, setSharing] = useState<SharingLevel>("private");
  const [pending, startTransition] = useTransition();

  if (!preview || preview.state !== "open") {
    const state = preview && preview.state !== "open" ? preview.state : "missing";
    const note = content.states[state];
    return (
      <div className="app-page">
        <EmptyNote title={note.title} body={note.body}>
          <Link href={preview?.state === "member" ? circleRoute(preview.groupId) : routes.social} className={linkClass}>
            {preview?.state === "member" ? content.openGroup : socialContent[language].states.notFound.back}
          </Link>
        </EmptyNote>
      </div>
    );
  }

  function join() {
    startTransition(async () => {
      const result = await joinWithLink({ token, workloadSharing: sharing });
      if (!result.ok || !result.data) return void toast.error(socialError(language, result.ok ? "save_failed" : result.code));
      toast.success(content.joined);
      router.push(circleRoute(result.data.groupId));
    });
  }

  return (
    <div className="app-page">
      <section className="paper-sheet mx-auto grid w-full max-w-xl gap-4" data-focus aria-labelledby="invite-title">
        <TogetherDoodle className="h-24 w-auto justify-self-center" />
        <div className="grid gap-1 text-center">
          <h1 id="invite-title" className="sheet-title">
            {content.title}
          </h1>
          <p className="text-lg font-extrabold">{content.intro(preview.inviterName, preview.groupName)}</p>
          <p className="text-sm text-muted-foreground">{content.members(preview.memberCount)}</p>
        </div>
        <p className="rounded-sm border-2 border-dashed border-foreground px-3 py-2 text-sm">{content.privacy}</p>
        <SharingPicker name="invite-sharing" value={sharing} onChange={setSharing} language={language} legend={socialContent[language].invitations.sharingLabel} />
        <Button type="button" size="lg" className="min-h-11" disabled={pending} onClick={join}>
          {pending ? content.joining : content.join}
        </Button>
      </section>
    </div>
  );
}
