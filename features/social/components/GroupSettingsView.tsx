"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { leaveGroup, removeGroup, renameGroup, saveMySharing } from "../actions";
import { socialContent, socialError } from "../content";
import type { SharingLevel } from "../domain/group";
import type { GroupSnapshot } from "../server/queries";
import { SharingPicker, fieldClass } from "./shared";

/** Pengaturan: what this member shares, the group's name (owners), leaving and deleting. */
export default function GroupSettingsView({ snapshot }: { snapshot: GroupSnapshot }) {
  const language = useLanguage();
  const content = socialContent[language].settings;
  const router = useRouter();
  const [sharing, setSharing] = useState<SharingLevel>(snapshot.me.workloadSharing);
  const [autoShare, setAutoShare] = useState(snapshot.me.autoShareProgress);
  const [name, setName] = useState(snapshot.group.name);
  const [description, setDescription] = useState(snapshot.group.description);
  const [pending, startTransition] = useTransition();
  const nameId = useId();
  const descriptionId = useId();
  const autoId = useId();
  const groupId = snapshot.group.id;
  const otherOwners = snapshot.members.some((member) => !member.isMe && member.role === "owner");
  const lastOwner = snapshot.isOwner && !otherOwners && snapshot.members.length > 1;

  function saveSharing(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await saveMySharing({ groupId, workloadSharing: sharing, autoShareProgress: autoShare });
      if (result.ok) toast.success(content.saved);
      else toast.error(socialError(language, result.code));
    });
  }

  function saveGroup(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await renameGroup({ groupId, name, description });
      if (result.ok) toast.success(content.renamed);
      else toast.error(socialError(language, result.code));
    });
  }

  function leave() {
    if (!window.confirm(content.leaveConfirm)) return;
    startTransition(async () => {
      const result = await leaveGroup({ groupId });
      if (!result.ok) return void toast.error(socialError(language, result.code));
      toast.success(content.left);
      router.push(routes.social);
    });
  }

  function remove() {
    if (!window.confirm(content.deleteConfirm)) return;
    startTransition(async () => {
      const result = await removeGroup({ groupId });
      if (!result.ok) return void toast.error(socialError(language, result.code));
      toast.success(content.deleted);
      router.push(routes.social);
    });
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="paper-sheet" data-focus aria-labelledby="sharing-title">
        <h2 id="sharing-title" className="sheet-title">
          {content.sharingTitle}
        </h2>
        <p className="sheet-intro">{content.sharingIntro}</p>
        <form onSubmit={saveSharing} className="mt-4 grid gap-5">
          <SharingPicker
            name="workload-sharing"
            value={sharing}
            onChange={setSharing}
            language={language}
            legend={socialContent[language].workload.title}
          />
          <label htmlFor={autoId} className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
            <input
              id={autoId}
              type="checkbox"
              checked={autoShare}
              onChange={(event) => setAutoShare(event.target.checked)}
              className="mt-1 size-4 accent-foreground"
            />
            <span className="grid gap-0.5">
              <span className="font-extrabold">{content.autoShareTitle}</span>
              <span className="text-sm text-muted-foreground">{content.autoShareBody}</span>
            </span>
          </label>
          <Button type="submit" className="min-h-11 justify-self-start" disabled={pending}>
            {content.save}
          </Button>
        </form>
      </section>

      <div className="grid gap-6">
        <section className="paper-plain" aria-labelledby="group-name-title">
          <h2 id="group-name-title" className="sheet-title">
            {content.groupTitle}
          </h2>
          {snapshot.isOwner ? (
            <form onSubmit={saveGroup} className="mt-3 grid gap-3">
              <div className="grid gap-1.5">
                <label htmlFor={nameId} className="text-sm font-bold">
                  {content.nameLabel}
                </label>
                <Input id={nameId} value={name} maxLength={40} required onChange={(event) => setName(event.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <label htmlFor={descriptionId} className="text-sm font-bold">
                  {content.descriptionLabel}
                </label>
                <textarea
                  id={descriptionId}
                  value={description}
                  maxLength={200}
                  rows={3}
                  onChange={(event) => setDescription(event.target.value)}
                  className={`${fieldClass} py-2`}
                />
              </div>
              <Button type="submit" variant="secondary" className="min-h-11 justify-self-start" disabled={pending || !name.trim()}>
                {content.rename}
              </Button>
            </form>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">{content.ownerOnly}</p>
          )}
        </section>

        <section className="paper-plain grid gap-2" aria-labelledby="leave-title">
          <h2 id="leave-title" className="sheet-title">
            {content.leaveTitle}
          </h2>
          <p className="text-sm text-muted-foreground">{lastOwner ? content.leaveLastOwner : content.leaveBody}</p>
          <Button type="button" variant="outline" className="min-h-11 justify-self-start" disabled={pending || lastOwner} onClick={leave}>
            {content.leave}
          </Button>
        </section>

        {snapshot.isOwner && (
          <section className="paper-plain grid gap-2" aria-labelledby="delete-title">
            <h2 id="delete-title" className="sheet-title">
              {content.deleteTitle}
            </h2>
            <p className="text-sm text-muted-foreground">{content.deleteBody}</p>
            <Button type="button" variant="destructive" className="min-h-11 justify-self-start" disabled={pending} onClick={remove}>
              {content.delete}
            </Button>
          </section>
        )}
      </div>
    </div>
  );
}
