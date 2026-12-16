"use client";

import Link from "next/link";
import { PiArrowRightBold } from "react-icons/pi";
import { useLanguage } from "@/lib/preferences";
import { circleRoute, routes } from "@/lib/routes";
import { socialContent } from "../content";
import type { GroupListEntry, Loaded, SocialHome } from "../server/queries";
import { NudgeMark, SharedFlame } from "./illustrations";
import HelpTip from "@/features/planner/components/HelpTip";
import { CircleChip, linkClass } from "./shared";

/** The group that needs the person most: at risk first, then broken, then the longest streak. */
function mostUrgent(groups: GroupListEntry[]): GroupListEntry | undefined {
  const rank = (group: GroupListEntry) =>
    group.streak?.status === "at_risk" ? 0 : group.streak?.status === "broken" ? 1 : group.streak ? 2 : 3;
  return [...groups].sort((a, b) => rank(a) - rank(b) || (b.streak?.current ?? 0) - (a.streak?.current ?? 0))[0];
}

/**
 * Streak bersama on "Hari ini": a nudge received today, the group that needs
 * the person most and who is still to contribute, and pending invitations.
 * Hidden while the social tables do not exist.
 */
export default function SocialTodayCard({ home }: { home: Loaded<SocialHome> }) {
  const language = useLanguage();
  if (home.status !== "ok") return null;
  const content = socialContent[language];
  const data = home.data;
  const group = mostUrgent(data.groups);
  const nudge = data.nudges.find((item) => item.direction === "received" && item.sentOn === data.today);

  return (
    <section className="paper-plain grid gap-3" aria-labelledby="social-today-title">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 id="social-today-title" className="text-sm font-extrabold text-muted-foreground">
            {content.today.title}
          </h2>
          <HelpTip topic="groupStreak" />
        </div>
        {group && <CircleChip status={group.streak ? group.streak.status : "solo"} language={language} />}
      </div>

      {nudge && (
        <p className="flex items-start gap-2 rounded-sm border-2 border-foreground bg-secondary/40 p-2 text-sm">
          <NudgeMark className="mt-0.5 size-4 shrink-0" />
          <span>
            <span className="font-bold">{nudge.person?.displayName ?? content.someone}:</span>{" "}
            {content.nudgeMessages[nudge.messageIndex] ?? content.nudgeMessages[0]}
          </span>
        </p>
      )}

      {group ? (
        <Link href={circleRoute(group.id)} className="flex items-center gap-3 rounded-sm border-2 border-foreground bg-surface p-3">
          <SharedFlame lit={(group.streak?.current ?? 0) > 0} className="h-10 w-auto shrink-0" />
          <span className="grid min-w-0 flex-1">
            <span className="truncate font-extrabold">{group.name}</span>
            <span className="text-xs text-muted-foreground">
              {group.streak
                ? `${content.streakDays(group.streak.current)} · ${content.today.waitingOn(group.streak.waitingToday)}`
                : content.home.members(group.memberCount)}
            </span>
          </span>
          <PiArrowRightBold aria-hidden />
        </Link>
      ) : (
        <p className="text-sm text-muted-foreground">{content.today.none}</p>
      )}

      {data.invitations.length > 0 && <p className="text-sm font-bold">{content.today.pendingInvites(data.invitations.length)}</p>}

      <Link href={routes.social} className={linkClass}>
        {group ? content.today.link : content.today.start}
      </Link>
    </section>
  );
}
