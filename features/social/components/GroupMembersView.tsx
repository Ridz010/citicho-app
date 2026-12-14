"use client";

import { useState, useTransition } from "react";
import { PiCopyBold, PiLinkBold, PiUserPlusBold } from "react-icons/pi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDayMonth } from "@/features/planner/content";
import { useLanguage, type Language } from "@/lib/preferences";
import { inviteRoute } from "@/lib/routes";
import { changeMemberRole, createInviteLink, inviteFriendToGroup, removeGroupMember, revokeInvitation } from "../actions";
import { socialContent, socialError } from "../content";
import { maxGroupMembers } from "../domain/circle";
import type { GroupSnapshot } from "../server/queries";
import { FriendAvatar } from "./illustrations";
import { formatStamp } from "./shared";

/** Anggota: the member list with roles, inviting friends, invitation links and open invitations. */
export default function GroupMembersView({ snapshot }: { snapshot: GroupSnapshot }) {
  const language = useLanguage();
  const content = socialContent[language].members;
  const full = snapshot.members.length >= maxGroupMembers;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="paper-sheet" data-focus aria-labelledby="members-title">
        <h2 id="members-title" className="sheet-title">
          {content.title}
        </h2>
        <p className="sheet-intro">{content.intro}</p>
        <ul className="ledger mt-3">
          {snapshot.members.map((member, index) => (
            <MemberRow key={member.userId} snapshot={snapshot} userId={member.userId} index={index} language={language} />
          ))}
        </ul>
      </section>

      <div className="grid gap-6">
        <InviteFriends snapshot={snapshot} full={full} language={language} />
        {snapshot.isOwner && <InviteLink groupId={snapshot.group.id} full={full} language={language} />}
        <PendingInvitations snapshot={snapshot} language={language} />
      </div>
    </div>
  );
}

function MemberRow({ snapshot, userId, index, language }: { snapshot: GroupSnapshot; userId: string; index: number; language: Language }) {
  const content = socialContent[language];
  const copy = content.members;
  const member = snapshot.members.find((item) => item.userId === userId);
  const [pending, startTransition] = useTransition();
  if (!member) return null;

  function setRole(role: "owner" | "member") {
    startTransition(async () => {
      const result = await changeMemberRole({ groupId: snapshot.group.id, userId, role });
      if (result.ok) toast.success(copy.roleChanged);
      else toast.error(socialError(language, result.code));
    });
  }

  function remove() {
    if (!member || !window.confirm(copy.removeConfirm(member.displayName))) return;
    startTransition(async () => {
      const result = await removeGroupMember({ groupId: snapshot.group.id, userId });
      if (result.ok) toast.success(copy.removed);
      else toast.error(socialError(language, result.code));
    });
  }

  return (
    <li className="ledger-row grid-cols-[auto_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
      <FriendAvatar name={member.displayName} index={index} me={member.isMe} />
      <span className="grid min-w-0">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate font-bold">{member.isMe ? `${member.displayName} (${content.you})` : member.displayName}</span>
          <span className="status-chip" data-status={member.role === "owner" ? "comfortable" : undefined}>
            {member.role === "owner" ? copy.owner : copy.member}
          </span>
        </span>
        <span className="text-xs text-muted-foreground">
          @{member.username} · {copy.joined(formatDayMonth(member.joinedOn, language))} ·{" "}
          {copy.sharing(content.workload.level[member.workloadSharing].name)}
        </span>
      </span>
      {snapshot.isOwner && !member.isMe && (
        <span className="col-span-2 flex flex-wrap gap-2 sm:col-span-1 sm:justify-end">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="min-h-11"
            disabled={pending}
            onClick={() => setRole(member.role === "owner" ? "member" : "owner")}
          >
            {member.role === "owner" ? copy.makeMember : copy.makeOwner}
          </Button>
          <Button type="button" size="sm" variant="ghost" className="min-h-11" disabled={pending} onClick={remove}>
            {copy.remove}
          </Button>
        </span>
      )}
    </li>
  );
}

function InviteFriends({ snapshot, full, language }: { snapshot: GroupSnapshot; full: boolean; language: Language }) {
  const copy = socialContent[language].members;
  const [pending, startTransition] = useTransition();

  function invite(userId: string, name: string) {
    startTransition(async () => {
      const result = await inviteFriendToGroup({ groupId: snapshot.group.id, userId });
      if (result.ok) toast.success(copy.invited(name));
      else toast.error(socialError(language, result.code));
    });
  }

  return (
    <section className="paper-plain" aria-labelledby="invite-friends-title">
      <h2 id="invite-friends-title" className="sheet-title">
        {copy.inviteTitle}
      </h2>
      <p className="sheet-intro">{copy.inviteIntro}</p>
      {full ? (
        <p className="mt-2 text-sm font-bold">{copy.full}</p>
      ) : snapshot.invitableFriends.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{copy.inviteNoFriends}</p>
      ) : (
        <ul className="ledger mt-2">
          {snapshot.invitableFriends.map((friend, index) => (
            <li key={friend.id} className="ledger-row grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
              <FriendAvatar name={friend.displayName} index={index + 3} size="sm" />
              <span className="grid min-w-0">
                <span className="truncate font-bold">{friend.displayName}</span>
                <span className="text-xs text-muted-foreground">@{friend.username}</span>
              </span>
              <Button type="button" size="sm" variant="secondary" className="min-h-11" disabled={pending} onClick={() => invite(friend.id, friend.displayName)}>
                <PiUserPlusBold aria-hidden />
                {copy.invite}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function InviteLink({ groupId, full, language }: { groupId: string; full: boolean; language: Language }) {
  const copy = socialContent[language].members;
  const [link, setLink] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function create() {
    startTransition(async () => {
      const result = await createInviteLink({ groupId });
      if (!result.ok || !result.data) return void toast.error(socialError(language, result.ok ? "save_failed" : result.code));
      setLink(`${window.location.origin}${inviteRoute(result.data.token)}`);
      toast.success(copy.linkReady);
    });
  }

  async function copyLink() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      toast.success(copy.copied);
    } catch {
      toast.error(socialError(language, "save_failed"));
    }
  }

  return (
    <section className="paper-plain grid gap-3" aria-labelledby="invite-link-title">
      <div>
        <h2 id="invite-link-title" className="sheet-title">
          {copy.linkTitle}
        </h2>
        <p className="sheet-intro">{copy.linkIntro}</p>
      </div>
      {link ? (
        <div className="grid gap-2">
          <div className="flex gap-2">
            <Input readOnly value={link} aria-label={copy.linkTitle} onFocus={(event) => event.currentTarget.select()} />
            <Button type="button" variant="secondary" className="min-h-11" onClick={copyLink}>
              <PiCopyBold aria-hidden />
              {copy.copy}
            </Button>
          </div>
          <p className="text-xs font-bold">{copy.linkOnce}</p>
        </div>
      ) : (
        <Button type="button" variant="outline" className="min-h-11 justify-self-start" disabled={pending || full} onClick={create}>
          <PiLinkBold aria-hidden />
          {full ? copy.full : copy.createLink}
        </Button>
      )}
    </section>
  );
}

function PendingInvitations({ snapshot, language }: { snapshot: GroupSnapshot; language: Language }) {
  const content = socialContent[language];
  const copy = content.members;
  const [pending, startTransition] = useTransition();

  function revoke(id: string) {
    startTransition(async () => {
      const result = await revokeInvitation({ id });
      if (result.ok) toast.success(copy.revoked);
      else toast.error(socialError(language, result.code));
    });
  }

  return (
    <section className="paper-plain" aria-labelledby="pending-invites-title">
      <h2 id="pending-invites-title" className="sheet-title">
        {copy.pendingTitle}
      </h2>
      {snapshot.invitations.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{copy.pendingEmpty}</p>
      ) : (
        <ul className="ledger mt-2">
          {snapshot.invitations.map((invitation) => (
            <li key={invitation.id} className="ledger-row grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm">
              <span className="grid">
                <span className="font-bold">
                  {invitation.isLink
                    ? copy.pendingLink(invitation.uses)
                    : copy.pendingFriend(invitation.invitee?.displayName ?? content.someone, invitation.inviter?.displayName ?? content.someone)}
                </span>
                <span className="text-xs text-muted-foreground">{copy.expires(formatStamp(invitation.expiresAt, language))}</span>
              </span>
              {snapshot.isOwner && (
                <Button type="button" size="sm" variant="ghost" className="min-h-11" disabled={pending} onClick={() => revoke(invitation.id)}>
                  {copy.revoke}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
