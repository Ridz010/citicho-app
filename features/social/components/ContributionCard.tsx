"use client";

import Link from "next/link";
import { useRef } from "react";
import { PiCheckBold, PiEyeSlashBold, PiTrophyBold } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { formatHours } from "@/features/planner/content";
import { isoWeekday } from "@/features/planner/domain/dates";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionQuery, motionStagger } from "@/lib/motion";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { socialContent } from "../content";
import type { ContributionBoard } from "../domain/contribution";
import { socialUxContent } from "../ux-content";
import { FriendAvatar } from "./illustrations";

/**
 * Bars that grow in from the left once, only when the person has not asked
 * for less motion. The numbers are already in place, so nothing waits for it.
 */
export function useGrowBars(scope: React.RefObject<HTMLElement | null>, dependency: unknown) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from("[data-grow]", {
          scaleX: 0,
          transformOrigin: "left center",
          duration: motionDuration.shift,
          ease: motionEase.settle,
          stagger: motionStagger.base,
        });
      });
      return () => media.revert();
    },
    { scope, dependencies: [dependency] },
  );
}

/**
 * Kontribusi anggota: who worked how much in the last seven days, on which
 * days, and how many task parts they finished. One row per member, the
 * number always written next to its bar so it is readable without colour.
 */
export default function ContributionCard({
  board,
  memberIndex,
}: {
  board: ContributionBoard;
  memberIndex: (userId: string) => number;
}) {
  const language = useLanguage();
  const copy = socialUxContent[language].contribution;
  const weekdays = socialUxContent[language].workload.weekdays;
  const you = socialContent[language].you;
  const rootRef = useRef<HTMLElement>(null);
  useGrowBars(rootRef, board);
  const showParts = board.entries.some((entry) => entry.parts !== null);
  const leader = board.entries[0];

  return (
    <section ref={rootRef} className="paper-plain grid gap-3" aria-labelledby="contribution-title">
      <div className="grid gap-1">
        <h2 id="contribution-title" className="sheet-title">
          {copy.title}
        </h2>
        <p className="sheet-intro">{copy.intro}</p>
      </div>

      {board.empty ? (
        <div className="grid gap-2 rounded-sm border-2 border-dashed border-foreground p-4" role="status">
          <p className="font-extrabold">{copy.empty.title}</p>
          <p className="text-sm text-muted-foreground">{copy.empty.body}</p>
          <Button asChild variant="secondary" size="sm" className="min-h-11 justify-self-start">
            <Link href={routes.dashboard}>{copy.empty.action}</Link>
          </Button>
        </div>
      ) : (
        <>
          {leader && leader.minutes !== null && leader.minutes > 0 && board.entries.length > 1 && (
            <p className="inline-flex items-center gap-2 justify-self-start rounded-full border-2 border-foreground bg-secondary px-3 py-1 text-xs font-extrabold">
              <PiTrophyBold aria-hidden />
              {copy.top(leader.isMe ? you : leader.name)}
            </p>
          )}
          <ol className="grid gap-3" aria-label={copy.week}>
            {board.entries.map((entry) => {
              const name = entry.isMe ? `${entry.name} (${you})` : entry.name;
              const width = entry.minutes === null ? 100 : (entry.minutes / board.maxMinutes) * 100;
              return (
                <li key={entry.userId} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 rounded-sm border-2 border-foreground bg-surface p-3">
                  <span className="row-span-2 self-start">
                    <FriendAvatar name={entry.name} index={memberIndex(entry.userId)} me={entry.isMe} done={entry.activeDays > 0} size="sm" />
                  </span>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <span className="font-bold break-words">{name}</span>
                    <span className="font-heading text-xl leading-none tabular-nums">
                      {entry.minutes === null ? (
                        <span className="inline-flex items-center gap-1 font-sans text-xs font-extrabold text-muted-foreground">
                          <PiEyeSlashBold aria-hidden />
                          {copy.hidden}
                        </span>
                      ) : (
                        formatHours(entry.minutes, language)
                      )}
                    </span>
                  </div>
                  <div className="grid gap-1.5">
                    <span className="block h-3 overflow-hidden rounded-full border-2 border-foreground bg-background" aria-hidden>
                      <span
                        data-grow
                        className={cn(
                          "block h-full",
                          entry.minutes === null ? "bg-[repeating-linear-gradient(135deg,var(--muted)_0_6px,transparent_6px_10px)]" : "bg-comfortable",
                        )}
                        style={{ width: `${Math.max(entry.minutes ? 4 : 0, width)}%` }}
                      />
                    </span>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-1" aria-label={`${copy.columns.days}: ${copy.daysValue(entry.activeDays, entry.days.length)}`}>
                        {entry.days.map((day) => (
                          <span
                            key={day.date}
                            title={`${weekdays[isoWeekday(day.date) - 1]} ${Number(day.date.slice(8))}`}
                            className={cn(
                              "grid size-5 place-items-center rounded-full border-2 text-[0.55rem] font-extrabold",
                              day.active ? "border-foreground bg-comfortable" : "border-input text-muted-foreground",
                            )}
                            aria-hidden
                          >
                            {day.active ? <PiCheckBold /> : Number(day.date.slice(8))}
                          </span>
                        ))}
                        <span className="ml-1 font-bold">{copy.daysValue(entry.activeDays, entry.days.length)}</span>
                      </span>
                      {showParts && entry.parts && (
                        <span className="font-bold">
                          {copy.columns.parts}: {copy.partsValue(entry.parts.done, entry.parts.held)}
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          {board.hiddenCount > 0 && <p className="text-xs text-muted-foreground">{copy.hiddenNote}</p>}
        </>
      )}
    </section>
  );
}
