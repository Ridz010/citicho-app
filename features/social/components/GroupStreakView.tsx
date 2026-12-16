"use client";

import { useRef, useTransition } from "react";
import { PiLifebuoyBold } from "react-icons/pi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatDayMonth, formatHours } from "@/features/planner/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionQuery, motionStagger } from "@/lib/motion";
import { useLanguage, type Language } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { streakMilestones } from "@/features/planner/domain/streak";
import { nudgeBlock, nudgesPerDay } from "../domain/nudge";
import { nudgeMember, repairGroupStreak } from "../actions";
import { socialContent, socialError } from "../content";
import type { GroupSnapshot } from "../server/queries";
import { contributionBoard } from "../domain/contribution";
import ContributionCard from "./ContributionCard";
import { BadgeSticker, FriendAvatar, NudgeMark, SharedFlame, TogetherDoodle } from "./illustrations";
import { DayDot, formatStamp } from "./shared";

/** The Streak tab: the streak, today per member with Senggol Teman, the calendar, milestones and history. */
export default function GroupStreakView({ snapshot }: { snapshot: GroupSnapshot }) {
  const language = useLanguage();
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from("[data-member-row]", {
          x: -10,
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

  return (
    <div ref={rootRef} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="grid gap-6">
        <StreakHero snapshot={snapshot} language={language} />
        <TodayMembers snapshot={snapshot} language={language} />
        <ContributionCard
          board={contributionBoard({ members: snapshot.members, contributions: snapshot.contributions, today: snapshot.today, tasks: null })}
          memberIndex={(userId) => Math.max(0, snapshot.members.findIndex((member) => member.userId === userId))}
        />
        {snapshot.streak && <GroupCalendar snapshot={snapshot} language={language} />}
      </div>
      <div className="grid gap-6">
        {snapshot.streak && <Milestones snapshot={snapshot} language={language} />}
        {snapshot.streak && <RunHistory snapshot={snapshot} language={language} />}
        <NudgeHistory snapshot={snapshot} language={language} />
      </div>
    </div>
  );
}

export function StreakHero({ snapshot, language }: { snapshot: GroupSnapshot; language: Language }) {
  const content = socialContent[language];
  const copy = content.streak;
  const streak = snapshot.streak;
  const [pending, startTransition] = useTransition();

  if (!streak) {
    return (
      <section className="paper-sheet" data-focus aria-labelledby="solo-title">
        <div className="grid justify-items-center gap-3 py-2 text-center">
          <TogetherDoodle className="h-24 w-auto" />
          <h2 id="solo-title" className="sheet-title">
            {content.group.soloTitle}
          </h2>
          <p className="max-w-sm text-sm text-muted-foreground">{content.group.soloBody}</p>
        </div>
      </section>
    );
  }

  const status = streak.status;
  const left = streak.nextMilestone === null ? 0 : streak.nextMilestone - streak.current;
  const nameOf = (userId: string) => {
    const member = snapshot.members.find((item) => item.userId === userId);
    return member?.isMe ? content.you : (member?.displayName ?? content.someone);
  };

  function repair() {
    startTransition(async () => {
      const result = await repairGroupStreak({ groupId: snapshot.group.id });
      if (result.ok) toast.success(copy.repaired);
      else toast.error(socialError(language, result.code));
    });
  }

  return (
    <section className="paper-sheet" data-focus aria-labelledby="group-streak-title">
      <h2 id="group-streak-title" className="sr-only">
        {content.group.tabs.streak}
      </h2>
      <div className="flex flex-wrap items-center gap-4">
        <SharedFlame lit={streak.current > 0} className="h-20 w-auto shrink-0" />
        <div className="grid gap-1">
          <p className="font-heading text-5xl leading-none tracking-[-0.04em]">
            <span className="tabular-nums">{streak.current}</span>{" "}
            <span className="font-sans text-sm font-extrabold tracking-normal">{copy.unit}</span>
          </p>
          <p className="text-xs text-muted-foreground">
            {copy.best(streak.longest)} · {copy.started(formatDayMonth(streak.startedOn, language))} · {copy.repairs(streak.repairsAvailable)}
          </p>
        </div>
      </div>

      <div
        className={cn(
          "mt-4 grid gap-1 text-sm font-semibold",
          (status === "at_risk" || status === "broken") &&
            "rounded-sm border-2 border-dashed border-foreground bg-[color-mix(in_srgb,var(--secondary)_45%,var(--paper))] px-3 py-2",
        )}
        role={status === "at_risk" ? "status" : undefined}
      >
        <p>{copy.statusLine[status]}</p>
        {streak.waitingToday.length > 0 && status !== "kept" && (
          <p className="text-xs font-bold">{copy.waitingFor(streak.waitingToday.map(nameOf).join(", "))}</p>
        )}
      </div>

      {streak.repairable && (
        <div className="mt-4 grid gap-2 rounded-sm border-2 border-foreground bg-surface p-3 shadow-control sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className="grid gap-0.5">
            <p className="flex items-center gap-2 font-extrabold">
              <PiLifebuoyBold aria-hidden className="size-5" />
              {copy.repairTitle}
            </p>
            <p className="text-sm text-muted-foreground">
              {copy.repairBody(formatDayMonth(streak.repairable, language), streak.repairsAvailable)}
            </p>
          </div>
          <Button type="button" variant="secondary" className="min-h-11" disabled={pending} onClick={repair}>
            {copy.repairAction}
          </Button>
        </div>
      )}

      {status === "broken" && !streak.repairable && (
        <div className="mt-4 grid gap-0.5">
          <p className="font-extrabold">{copy.brokenTitle}</p>
          <p className="text-sm text-muted-foreground">{copy.brokenBody}</p>
        </div>
      )}

      <div className="mt-4 grid gap-2">
        <p className="text-xs font-bold">
          {streak.nextMilestone === null ? copy.allMilestones : copy.nextMilestone(left, streak.nextMilestone)}
        </p>
        {streak.nextMilestone !== null && (
          <div
            className="h-2.5 max-w-md overflow-hidden rounded-full border-2 border-foreground bg-surface"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={streak.nextMilestone}
            aria-valuenow={streak.current}
            aria-label={copy.nextMilestone(left, streak.nextMilestone)}
          >
            <span className="block h-full bg-comfortable" style={{ width: `${(streak.current / streak.nextMilestone) * 100}%` }} />
          </div>
        )}
      </div>
    </section>
  );
}

/** Who contributed today, with a Senggol for those who have not. */
export function TodayMembers({ snapshot, language }: { snapshot: GroupSnapshot; language: Language }) {
  const copy = socialContent[language].streak;
  const left = Math.max(0, nudgesPerDay - snapshot.nudges.sentToday);
  return (
    <section className="paper-plain" aria-labelledby="group-today-title">
      <h2 id="group-today-title" className="sheet-title">
        {copy.todayTitle}
      </h2>
      <p className="sheet-intro">{copy.todayIntro}</p>
      <ul className="ledger mt-2">
        {snapshot.members.map((member, index) => (
          <MemberRow key={member.userId} snapshot={snapshot} userId={member.userId} index={index} language={language} />
        ))}
      </ul>
      {snapshot.members.length > 1 && (
        <p className="mt-3 flex items-center gap-2 text-xs font-bold text-muted-foreground" aria-live="polite">
          <NudgeMark className="size-4" />
          {copy.nudgesLeft(left)}
        </p>
      )}
    </section>
  );
}

function MemberRow({ snapshot, userId, index, language }: { snapshot: GroupSnapshot; userId: string; index: number; language: Language }) {
  const content = socialContent[language];
  const copy = content.streak;
  const member = snapshot.members.find((item) => item.userId === userId);
  const [pending, startTransition] = useTransition();
  if (!member) return null;
  const day = snapshot.memberToday[userId] ?? { state: "pending" as const, minutes: null };
  const block = nudgeBlock({
    isMe: member.isMe,
    memberState: day.state,
    alreadyNudgedToday: snapshot.nudges.nudgedToday.includes(userId),
    sentToday: snapshot.nudges.sentToday,
  });
  const name = member.isMe ? content.you : member.displayName;

  function nudge() {
    startTransition(async () => {
      const result = await nudgeMember({ groupId: snapshot.group.id, userId });
      if (result.ok) toast.success(copy.nudgeSent(member?.displayName ?? ""));
      else toast.error(socialError(language, result.code));
    });
  }

  return (
    <li data-member-row className="ledger-row grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
      <FriendAvatar name={member.displayName} index={index} me={member.isMe} done={day.state === "active"} />
      <span className="grid min-w-0">
        <span className="truncate font-bold">{name}</span>
        <span className="text-xs text-muted-foreground">
          {copy.memberState[day.state]}
          {day.minutes === null
            ? ` · ${copy.privateMinutes}`
            : day.minutes > 0
              ? ` · ${formatHours(day.minutes, language)}`
              : ""}
        </span>
      </span>
      {!member.isMe &&
        (block === null ? (
          <Button type="button" size="sm" variant="secondary" className="min-h-11" disabled={pending} onClick={nudge}>
            <NudgeMark className="size-4" />
            {pending ? copy.nudging : copy.nudge}
          </Button>
        ) : (
          <span className="max-w-28 text-right text-xs font-bold text-muted-foreground">{copy.nudgeBlocked[block]}</span>
        ))}
    </li>
  );
}

function GroupCalendar({ snapshot, language }: { snapshot: GroupSnapshot; language: Language }) {
  const content = socialContent[language];
  const copy = content.streak;
  const days = snapshot.streak?.days.slice(-14) ?? [];
  if (days.length === 0) return null;
  // Capped cells: a young group with few days must not stretch into big blocks.
  const columns = { gridTemplateColumns: `minmax(4.5rem,auto) repeat(${days.length}, minmax(0.75rem,2rem))`, justifyContent: "start" };

  return (
    <section className="paper-plain" aria-labelledby="calendar-title">
      <h2 id="calendar-title" className="sheet-title">
        {copy.calendarTitle}
      </h2>
      <p className="sheet-intro">{copy.calendarIntro}</p>
      <div className="mt-3 grid gap-1.5 overflow-x-auto">
        {snapshot.members.map((member) => (
          <div key={member.userId} className="grid items-center gap-1" style={columns}>
            <span className="truncate pr-2 text-xs font-bold">{member.isMe ? content.you : member.displayName}</span>
            {days.map((day) => {
              const state = day.members[member.userId] ?? "away";
              return (
                <DayDot
                  key={day.date}
                  state={state}
                  label={`${member.displayName}, ${formatDayMonth(day.date, language)}: ${copy.memberDayStates[state]}`}
                />
              );
            })}
          </div>
        ))}
        <div className="grid items-center gap-1 border-t-2 border-foreground pt-1.5" style={columns}>
          <span className="pr-2 text-xs font-extrabold">{copy.groupRow}</span>
          {days.map((day) => (
            <DayDot key={day.date} state={day.state} label={`${formatDayMonth(day.date, language)}: ${copy.dayStates[day.state]}`} />
          ))}
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{copy.legend}</p>
    </section>
  );
}

function Milestones({ snapshot, language }: { snapshot: GroupSnapshot; language: Language }) {
  const copy = socialContent[language].streak;
  const streak = snapshot.streak;
  if (!streak) return null;
  return (
    <section className="paper-plain" aria-labelledby="milestones-title">
      <h2 id="milestones-title" className="sheet-title">
        {copy.milestonesTitle}
      </h2>
      <ul className="mt-3 flex flex-wrap gap-3">
        {streakMilestones.map((days) => (
          <li key={days}>
            <BadgeSticker days={days} label={copy.milestone(days)} reached={streak.reached.includes(days)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function RunHistory({ snapshot, language }: { snapshot: GroupSnapshot; language: Language }) {
  const copy = socialContent[language].streak;
  const runs = snapshot.streak?.pastRuns ?? [];
  return (
    <section className="paper-plain" aria-labelledby="runs-title">
      <h2 id="runs-title" className="sheet-title">
        {copy.historyTitle}
      </h2>
      {runs.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{copy.historyEmpty}</p>
      ) : (
        <ul className="ledger mt-2">
          {runs.slice(0, 6).map((run) => (
            <li key={run.start} className="ledger-row text-sm">
              {copy.pastRun(run.length, formatDayMonth(run.start, language), formatDayMonth(run.end, language))}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function NudgeHistory({ snapshot, language }: { snapshot: GroupSnapshot; language: Language }) {
  const content = socialContent[language];
  const copy = content.streak;
  const history = snapshot.nudges.history;
  return (
    <section className="paper-plain" aria-labelledby="nudge-history-title">
      <h2 id="nudge-history-title" className="sheet-title">
        {copy.nudgeHistoryTitle}
      </h2>
      {history.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{copy.nudgeHistoryEmpty}</p>
      ) : (
        <ul className="ledger mt-2">
          {history.slice(0, 12).map((nudge) => {
            const name = nudge.person?.displayName ?? content.someone;
            return (
              <li key={nudge.id} className="ledger-row grid gap-0.5 text-sm">
                <span className="font-bold">{nudge.direction === "sent" ? copy.nudgeSentRow(name) : copy.nudgeReceivedRow(name)}</span>
                <span className="text-muted-foreground">“{content.nudgeMessages[nudge.messageIndex] ?? content.nudgeMessages[0]}”</span>
                <span className="text-xs text-muted-foreground">{formatStamp(nudge.createdAt, language)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
