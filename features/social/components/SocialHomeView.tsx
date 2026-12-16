"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { PiArrowRightBold, PiCheckBold, PiMagnifyingGlassBold, PiPlusBold, PiUserPlusBold } from "react-icons/pi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DemoTape } from "@/features/planner/components/PlanSide";
import { PageHeading } from "@/features/planner/components/primitives";
import { formatDayMonth } from "@/features/planner/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionQuery, motionStagger } from "@/lib/motion";
import { useLanguage, type Language } from "@/lib/preferences";
import { circleRoute, routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import {
  browseUsers,
  createGroup,
  removeFriendship,
  respondFriendRequest,
  respondGroupInvitation,
  searchUsers,
  sendFriendRequest,
} from "../actions";
import { socialContent, socialError } from "../content";
import { socialUxContent } from "../ux-content";
import type { SharingLevel } from "../domain/group";
import type { PersonRef } from "../server/repository";
import type { GroupListEntry, InvitationEntry, Loaded, SocialHome } from "../server/queries";
import { FriendAvatar, NudgeMark, SharedFlame, TogetherDoodle } from "./illustrations";
import { CircleChip, LoadNote, SharingPicker, fieldClass, formatStamp, linkClass } from "./shared";

/**
 * "Streak bersama" home: what is waiting (group invitations, friend
 * requests, nudges), the person's groups, and on the side their friends,
 * the search by username, and how the personal and group streaks differ.
 */
export default function SocialHomeView({ home, personalStreak }: { home: Loaded<SocialHome>; personalStreak: number }) {
  const language = useLanguage();
  const content = socialContent[language];

  return (
    <div className="app-page">
      {home.status === "ok" && home.data.isDemo && <DemoTape language={language} />}
      <PageHeading lead={content.title} emphasis={content.emphasis} intro={content.intro} />
      {home.status === "ok" ? (
        <HomeBody home={home.data} personalStreak={personalStreak} language={language} />
      ) : (
        <LoadNote status={home.status} language={language} />
      )}
    </div>
  );
}

function HomeBody({ home, personalStreak, language }: { home: SocialHome; personalStreak: number; language: Language }) {
  const content = socialContent[language];
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from("[data-group-card]", {
          y: 14,
          autoAlpha: 0,
          duration: motionDuration.settle,
          ease: motionEase.drop,
          stagger: motionStagger.base,
        });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  const receivedToday = home.nudges.filter((nudge) => nudge.direction === "received" && nudge.sentOn === home.today);
  const hasIncoming = home.invitations.length > 0 || home.incoming.length > 0 || receivedToday.length > 0;

  return (
    <div ref={rootRef} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="grid gap-6">
        {home.isDemo && (
          <p className="rounded-sm border-2 border-dashed border-foreground bg-surface px-3 py-2 text-sm font-semibold">
            {content.demoNote}
          </p>
        )}

        <GettingStarted home={home} language={language} />

        {hasIncoming && (
          <section className="paper-plain" aria-labelledby="incoming-title">
            <h2 id="incoming-title" className="sheet-title">
              {content.home.incomingTitle}
            </h2>
            <div className="mt-3 grid gap-3">
              {receivedToday.map((nudge) => (
                <div key={nudge.id} className="flex items-start gap-3 rounded-sm border-2 border-foreground bg-secondary/40 p-3">
                  <NudgeMark className="mt-0.5 size-5 shrink-0" />
                  <div className="grid gap-1">
                    <p className="text-sm font-bold">
                      {content.notifications.kinds.nudge(nudge.person?.displayName ?? content.someone, nudge.groupName, {
                        count: 1,
                        preview: "",
                      })}
                    </p>
                    <p className="text-sm">“{content.nudgeMessages[nudge.messageIndex] ?? content.nudgeMessages[0]}”</p>
                    <Link href={routes.dashboard} className={linkClass}>
                      {content.group.myToday.action}
                    </Link>
                  </div>
                </div>
              ))}
              {home.invitations.map((invitation) => (
                <InvitationCard key={invitation.id} invitation={invitation} language={language} />
              ))}
              {home.incoming.map((request) => (
                <FriendRequestRow key={request.id} id={request.id} person={request.person} language={language} />
              ))}
            </div>
          </section>
        )}

        <section className="paper-sheet" data-focus aria-labelledby="groups-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="groups-title" className="sheet-title">
              {content.home.groupsTitle}
            </h2>
            <CreateGroupSheet language={language} />
          </div>
          {home.groups.length === 0 ? (
            <div className="mt-4 grid justify-items-center gap-3 rounded-sm border-2 border-dashed border-input px-4 py-6 text-center">
              <TogetherDoodle className="h-24 w-auto" />
              <h3 className="font-extrabold">{content.home.groupsEmpty.title}</h3>
              <p className="max-w-sm text-sm text-muted-foreground">{content.home.groupsEmpty.body}</p>
            </div>
          ) : (
            <ul className="mt-4 grid gap-3">
              {home.groups.map((group) => (
                <GroupCard key={group.id} group={group} language={language} />
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-6">
        <FriendsPanel home={home} language={language} />

        <section className="paper-plain grid gap-4" aria-labelledby="kinds-title">
          <h2 id="kinds-title" className="sheet-title">
            {content.rules.title}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-sm border-2 border-foreground bg-surface p-3">
              <p className="font-extrabold">{content.kinds.personalTitle}</p>
              <p className="text-sm text-muted-foreground">{content.kinds.personalBody(personalStreak)}</p>
              <Link href={routes.stats} className={linkClass}>
                {content.kinds.personalLink}
              </Link>
            </div>
            <div className="rounded-sm border-2 border-foreground bg-surface p-3">
              <p className="font-extrabold">{content.kinds.groupTitle}</p>
              <p className="text-sm text-muted-foreground">{content.kinds.groupBody}</p>
            </div>
          </div>
          <ul className="grid list-disc gap-1.5 pl-5 text-sm">
            {content.rules.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/**
 * The four steps from nothing to a working group, each ticked off from the
 * real state of the account, with the next one highlighted. Hidden once
 * everything is done, so it never gets in the way of a running group.
 */
function GettingStarted({ home, language }: { home: SocialHome; language: Language }) {
  const copy = socialUxContent[language].steps.social;
  const done = [
    home.friends.length > 0,
    home.groups.length > 0,
    home.groups.some((group) => group.memberCount > 1),
    home.groups.some((group) => (group.streak?.current ?? 0) > 0),
  ];
  if (done.every(Boolean)) return null;
  const next = done.findIndex((step) => !step);

  return (
    <section className="paper-plain grid gap-3" aria-labelledby="getting-started-title">
      <div className="grid gap-1">
        <h2 id="getting-started-title" className="sheet-title">
          {copy.title}
        </h2>
        <p className="sheet-intro">{copy.intro}</p>
      </div>
      <ol className="grid gap-2 sm:grid-cols-2">
        {copy.items.map((item, index) => (
          <li
            key={item.title}
            aria-current={index === next ? "step" : undefined}
            className={cn(
              "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-sm border-2 p-3",
              index === next ? "border-foreground bg-secondary shadow-control" : done[index] ? "border-foreground bg-surface" : "border-dashed border-input",
            )}
          >
            <span
              className={cn(
                "grid size-8 place-items-center rounded-full border-2 border-foreground text-sm font-extrabold",
                done[index] ? "bg-comfortable" : "bg-background",
              )}
              aria-hidden
            >
              {done[index] ? <PiCheckBold /> : index + 1}
            </span>
            <span className="grid content-start gap-0.5">
              <span className="text-sm font-extrabold">{item.title}</span>
              <span className="text-xs">{done[index] ? item.done : item.body}</span>
              {index === next && <span className="text-[0.7rem] font-extrabold uppercase">{copy.next}</span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function GroupCard({ group, language }: { group: GroupListEntry; language: Language }) {
  const content = socialContent[language];
  const streak = group.streak;
  return (
    <li data-group-card>
      <Link
        href={circleRoute(group.id)}
        className="grid gap-3 rounded-sm border-2 border-foreground bg-surface p-4 shadow-control transition-transform hover:-translate-y-0.5 focus-visible:-translate-y-0.5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center"
      >
        <SharedFlame lit={(streak?.current ?? 0) > 0} className="h-14 w-auto" />
        <span className="grid min-w-0 gap-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="truncate text-lg font-extrabold">{group.name}</span>
            <CircleChip status={streak ? streak.status : "solo"} language={language} />
            {group.role === "owner" && <span className="text-xs font-bold text-muted-foreground">{content.home.roleOwner}</span>}
          </span>
          <span className="text-sm text-muted-foreground">
            {streak
              ? `${content.streakDays(streak.current)} · ${content.doneCount(streak.doneToday, streak.memberCount)}`
              : content.home.members(group.memberCount)}
          </span>
          <span className="flex -space-x-1.5" aria-hidden>
            {group.members.map((member, index) => (
              <FriendAvatar key={member.id} name={member.displayName} index={index} size="sm" />
            ))}
          </span>
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-extrabold">
          {content.home.open}
          <PiArrowRightBold aria-hidden />
        </span>
      </Link>
    </li>
  );
}

function InvitationCard({ invitation, language }: { invitation: InvitationEntry; language: Language }) {
  const content = socialContent[language].invitations;
  const router = useRouter();
  const [sharing, setSharing] = useState<SharingLevel>("private");
  const [pending, startTransition] = useTransition();

  function answer(accept: boolean) {
    startTransition(async () => {
      const result = await respondGroupInvitation({ id: invitation.id, accept, workloadSharing: sharing });
      if (!result.ok) return void toast.error(socialError(language, result.code));
      toast.success(accept ? content.accepted : content.declined);
      if (accept && result.data?.groupId) router.push(circleRoute(result.data.groupId));
    });
  }

  return (
    <div className="grid gap-3 rounded-sm border-2 border-foreground bg-surface p-3">
      <div>
        <p className="font-extrabold">
          {content.from(invitation.inviter?.displayName ?? socialContent[language].someone, invitation.groupName)}
        </p>
        <p className="text-xs text-muted-foreground">
          {content.members(invitation.memberCount)} · {content.expires(formatStamp(invitation.expiresAt, language))}
        </p>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer font-bold">{content.sharingLabel}</summary>
        <div className="mt-2">
          <SharingPicker
            name={`sharing-${invitation.id}`}
            value={sharing}
            onChange={setSharing}
            language={language}
            legend={content.sharingLabel}
          />
        </div>
      </details>
      <div className="flex flex-wrap gap-2">
        <Button type="button" className="min-h-11" disabled={pending} onClick={() => answer(true)}>
          {content.accept}
        </Button>
        <Button type="button" variant="outline" className="min-h-11" disabled={pending} onClick={() => answer(false)}>
          {content.decline}
        </Button>
      </div>
    </div>
  );
}

function FriendRequestRow({ id, person, language }: { id: string; person: PersonRef; language: Language }) {
  const content = socialContent[language].friends;
  const [pending, startTransition] = useTransition();

  function answer(accept: boolean) {
    startTransition(async () => {
      const result = await respondFriendRequest({ id, accept });
      if (!result.ok) toast.error(socialError(language, result.code));
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-sm border-2 border-foreground bg-surface p-3">
      <FriendAvatar name={person.displayName} index={1} />
      <span className="grid min-w-0 flex-1">
        <span className="font-bold">{socialContent[language].notifications.kinds.friend_request(person.displayName, "", { count: 1, preview: "" })}</span>
        <span className="text-xs text-muted-foreground">@{person.username}</span>
      </span>
      <span className="flex gap-2">
        <Button type="button" size="sm" className="min-h-11" disabled={pending} onClick={() => answer(true)}>
          {content.accept}
        </Button>
        <Button type="button" size="sm" variant="outline" className="min-h-11" disabled={pending} onClick={() => answer(false)}>
          {content.decline}
        </Button>
      </span>
    </div>
  );
}

function FriendsPanel({ home, language }: { home: SocialHome; language: Language }) {
  const content = socialContent[language].friends;
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PersonRef[] | null>(null);
  const [searching, startSearch] = useTransition();
  const [pending, startTransition] = useTransition();
  const inputId = useId();
  const hintId = useId();
  const searchable = query.trim().replace(/^@/, "").length >= 2;
  const shown = searchable ? results : null;

  const known = new Map<string, "friend" | "outgoing" | "incoming">([
    ...home.friends.map((friend) => [friend.id, "friend"] as const),
    ...home.outgoing.map((request) => [request.person.id, "outgoing"] as const),
    ...home.incoming.map((request) => [request.person.id, "incoming"] as const),
  ]);

  // Debounced search as the person types.
  useEffect(() => {
    const value = query.trim();
    if (value.replace(/^@/, "").length < 2) return;
    const timer = window.setTimeout(() => {
      startSearch(async () => {
        const result = await searchUsers({ query: value });
        setResults(result.ok ? (result.data ?? []) : []);
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  function add(person: PersonRef) {
    startTransition(async () => {
      const result = await sendFriendRequest({ username: person.username });
      if (!result.ok) return void toast.error(socialError(language, result.code));
      toast.success(result.data?.state === "accepted" ? content.acceptedNow(person.displayName) : content.sent(person.displayName));
    });
  }

  function remove(friendshipId: string, name: string, confirmFirst: boolean) {
    if (confirmFirst && !window.confirm(content.removeConfirm(name))) return;
    startTransition(async () => {
      const result = await removeFriendship({ id: friendshipId });
      if (!result.ok) toast.error(socialError(language, result.code));
      else if (confirmFirst) toast.success(content.removed);
    });
  }

  return (
    <section className="paper-plain" aria-labelledby="friends-title">
      <h2 id="friends-title" className="sheet-title">
        {content.title}
      </h2>
      <p className="sheet-intro">{content.intro}</p>
      {home.me && <p className="mt-2 text-sm font-bold">{content.myUsername(home.me.username)}</p>}

      <div className="mt-3 grid gap-1.5">
        <label htmlFor={inputId} className="text-sm font-bold">
          {content.searchLabel}
        </label>
        <div className="relative">
          <PiMagnifyingGlassBold aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            id={inputId}
            value={query}
            onChange={(event) => setQuery(event.target.value.toLowerCase())}
            placeholder={content.searchPlaceholder}
            autoComplete="off"
            spellCheck={false}
            aria-describedby={hintId}
            className="pl-9"
          />
        </div>
        <p id={hintId} className="text-xs text-muted-foreground">
          {content.searchHint} {home.isDemo && content.demoHint}
        </p>
      </div>

      <div aria-live="polite" className="mt-2">
        {searching && <p className="text-sm text-muted-foreground">{content.searching}</p>}
        {!searching && shown?.length === 0 && <p className="text-sm text-muted-foreground">{content.noResults}</p>}
        {!searching && shown && shown.length > 0 && (
          <ul className="ledger">
            {shown.map((person, index) => {
              const state = known.get(person.id);
              return (
                <li key={person.id} className="ledger-row grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <FriendAvatar name={person.displayName} index={index} size="sm" />
                  <span className="grid min-w-0">
                    <span className="truncate font-bold">{person.displayName}</span>
                    <span className="text-xs text-muted-foreground">@{person.username}</span>
                  </span>
                  {state === "friend" ? (
                    <span className="text-xs font-bold text-muted-foreground">✓</span>
                  ) : state === "outgoing" ? (
                    <span className="text-xs font-bold text-muted-foreground">{content.requested}</span>
                  ) : (
                    <Button type="button" size="sm" variant="secondary" className="min-h-11" disabled={pending} onClick={() => add(person)}>
                      <PiUserPlusBold aria-hidden />
                      {state === "incoming" ? content.accept : content.add}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Directory home={home} known={known} pending={pending} onAdd={add} language={language} />

      {home.outgoing.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-extrabold">{content.outgoingTitle}</h3>
          <ul className="ledger mt-1">
            {home.outgoing.map((request, index) => (
              <li key={request.id} className="ledger-row grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                <FriendAvatar name={request.person.displayName} index={index + 2} size="sm" />
                <span className="truncate text-sm font-bold">@{request.person.username}</span>
                <Button type="button" size="sm" variant="outline" className="min-h-11" disabled={pending} onClick={() => remove(request.id, request.person.displayName, false)}>
                  {content.cancel}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4">
        {home.friends.length === 0 ? (
          <div className="rounded-sm border-2 border-dashed border-input p-3 text-sm">
            <p className="font-extrabold">{content.empty.title}</p>
            <p className="text-muted-foreground">{content.empty.body}</p>
          </div>
        ) : (
          <ul className="ledger">
            {home.friends.map((friend, index) => (
              <li key={friend.id} className="ledger-row grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                <FriendAvatar name={friend.displayName} index={index} />
                <span className="grid min-w-0">
                  <span className="truncate font-bold">{friend.displayName}</span>
                  <span className="text-xs text-muted-foreground">
                    @{friend.username} · {formatDayMonth(friend.since.slice(0, 10), language)}
                  </span>
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="min-h-11"
                  disabled={pending}
                  onClick={() => remove(friend.friendshipId, friend.displayName, true)}
                >
                  {content.remove}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/**
 * The people list: pick someone without knowing their username. Friends,
 * people with an open request and the caller never appear (the server
 * leaves them out); someone who just got a request here is marked at once.
 */
function Directory({
  home,
  known,
  pending,
  onAdd,
  language,
}: {
  home: SocialHome;
  known: Map<string, "friend" | "outgoing" | "incoming">;
  pending: boolean;
  onAdd: (person: PersonRef) => void;
  language: Language;
}) {
  const copy = socialUxContent[language].directory;
  const [extra, setExtra] = useState<PersonRef[]>([]);
  const [hasMore, setHasMore] = useState(home.directory.hasMore);
  const [filter, setFilter] = useState("");
  const [loading, startLoading] = useTransition();
  const filterId = useId();
  const people = [...home.directory.people, ...extra].filter(
    (person, index, list) => list.findIndex((item) => item.id === person.id) === index && known.get(person.id) !== "friend",
  );
  const needle = filter.trim().toLowerCase().replace(/^@/, "");
  const shown = needle
    ? people.filter((person) => person.displayName.toLowerCase().includes(needle) || person.username.includes(needle))
    : people;

  function more() {
    startLoading(async () => {
      const result = await browseUsers({ offset: home.directory.people.length + extra.length });
      if (!result.ok || !result.data) return void toast.error(socialError(language, result.ok ? "save_failed" : result.code));
      setExtra((current) => [...current, ...result.data!.people]);
      setHasMore(result.data.hasMore);
    });
  }

  return (
    <div className="mt-4 grid gap-2 rounded-sm border-2 border-foreground bg-surface p-3">
      <div className="grid gap-0.5">
        <h3 className="text-sm font-extrabold">{copy.title}</h3>
        <p className="text-xs text-muted-foreground">{copy.intro}</p>
      </div>
      {people.length > 0 && (
        <div className="grid gap-1">
          <label htmlFor={filterId} className="sr-only">
            {copy.filter}
          </label>
          <Input id={filterId} value={filter} onChange={(event) => setFilter(event.target.value)} placeholder={copy.filterPlaceholder} autoComplete="off" />
        </div>
      )}
      {people.length === 0 ? (
        <p className="text-sm text-muted-foreground">{copy.empty}</p>
      ) : shown.length === 0 ? (
        <p className="text-sm text-muted-foreground">{copy.noMatch}</p>
      ) : (
        <ul className="grid max-h-80 gap-1 overflow-y-auto pr-1">
          {shown.map((person, index) => {
            const state = known.get(person.id);
            return (
              <li key={person.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-sm px-1 py-1 hover:bg-accent">
                <FriendAvatar name={person.displayName} index={index} size="sm" />
                <span className="grid min-w-0">
                  <span className="font-bold break-words">{person.displayName}</span>
                  <span className="truncate text-xs text-muted-foreground">@{person.username}</span>
                </span>
                {state === "outgoing" ? (
                  <span className="text-xs font-bold text-muted-foreground">{socialContent[language].friends.requested}</span>
                ) : (
                  <Button type="button" size="sm" variant="secondary" className="min-h-11" disabled={pending} onClick={() => onAdd(person)}>
                    <PiUserPlusBold aria-hidden />
                    {state === "incoming" ? copy.accept : copy.add}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {hasMore && (
        <Button type="button" variant="outline" size="sm" className="min-h-11 justify-self-start" disabled={loading} onClick={more}>
          {loading ? copy.loading : copy.more}
        </Button>
      )}
    </div>
  );
}

export function CreateGroupSheet({ language }: { language: Language }) {
  const content = socialContent[language].create;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const nameId = useId();
  const descriptionId = useId();
  const errorId = useId();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setProblem(socialError(language, "required"));
    startTransition(async () => {
      const result = await createGroup({ name, description });
      if (!result.ok || !result.data) return setProblem(socialError(language, result.ok ? "save_failed" : result.code));
      toast.success(content.created);
      setOpen(false);
      setName("");
      setDescription("");
      router.push(`${circleRoute(result.data.id)}/members`);
    });
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="secondary" className="min-h-11 px-4">
          <PiPlusBold aria-hidden />
          {content.title}
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{content.title}</SheetTitle>
          <SheetDescription>{content.intro}</SheetDescription>
        </SheetHeader>
        <form onSubmit={submit} className="grid gap-4 px-4 pb-6" noValidate>
          <div className="grid gap-1.5">
            <label htmlFor={nameId} className="text-sm font-bold">
              {content.nameLabel}
            </label>
            <Input
              id={nameId}
              value={name}
              maxLength={40}
              required
              placeholder={content.namePlaceholder}
              onChange={(event) => {
                setName(event.target.value);
                setProblem(null);
              }}
              aria-invalid={problem ? true : undefined}
              aria-describedby={problem ? errorId : undefined}
            />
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
              placeholder={content.descriptionPlaceholder}
              onChange={(event) => setDescription(event.target.value)}
              className={`${fieldClass} py-2`}
            />
          </div>
          {problem && (
            <p id={errorId} role="alert" className="text-sm font-bold text-overload">
              {problem}
            </p>
          )}
          <Button type="submit" className="min-h-11" disabled={pending}>
            {pending ? content.submitting : content.submit}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
