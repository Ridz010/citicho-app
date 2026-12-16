"use client";

import Link from "next/link";
import { useRef } from "react";
import { PiSparkleBold } from "react-icons/pi";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionQuery, motionStagger } from "@/lib/motion";
import type { Language } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { formatDayMonth } from "../content";
import { streakMilestones, type Streak, type StreakDayState } from "../domain/streak";
import HelpTip from "./HelpTip";
import { progressContent } from "../progress-content";

/** A hand-drawn flame. Lit when the streak is alive, an outline when it is not. */
export function StreakFlame({ lit, className }: { lit: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 64 72"
      className={cn("group stroke-foreground [stroke-linejoin:round]", className)}
      data-lit={lit ? "" : undefined}
      aria-hidden
    >
      <path
        data-flame="outer"
        className="fill-surface stroke-3 group-data-lit:fill-secondary"
        d="M32 4c3 10 14 16 18 28 5 15-4 33-18 34C17 67 8 55 10 41c1-9 7-14 9-21 4 6 4 10 8 12-1-10 1-20 5-28Z"
      />
      <path
        data-flame="inner"
        className="fill-none stroke-[2.5] [stroke-dasharray:4_5] group-data-lit:fill-surface group-data-lit:[stroke-dasharray:none]"
        d="M32 34c2 6 9 9 10 17 1 8-4 13-10 13s-11-5-10-12c1-5 4-7 5-11 2 3 2 5 4 6 0-5 0-9 1-13Z"
      />
      <path
        data-flame="spark"
        className="fill-none stroke-2 opacity-0 group-data-lit:fill-comfortable group-data-lit:opacity-100"
        d="M52 10l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"
      />
    </svg>
  );
}

const dotStyles: Record<StreakDayState, string> = {
  active: "bg-comfortable",
  rest: "border-dashed border-foreground/40 bg-transparent",
  missed: "bg-[color-mix(in_srgb,var(--foreground)_10%,var(--surface))]",
  pending: "border-[2.5px] bg-[repeating-linear-gradient(-45deg,var(--secondary)_0_3px,var(--surface)_3px_6px)]",
};

/**
 * The streak: the number, a four-week dot calendar, and the next badge. It
 * sits on "Hari ini" and "Statistik" and links to Wrapped.
 */
export default function StreakCard({
  streak,
  language,
  showWrappedLink = true,
}: {
  streak: Streak;
  language: Language;
  showWrappedLink?: boolean;
}) {
  const content = progressContent[language].streak;
  const rootRef = useRef<HTMLElement>(null);
  const lit = streak.current > 0;

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from("[data-streak-dot]", {
          scale: 0,
          duration: motionDuration.settle,
          ease: motionEase.drop,
          stagger: { each: motionStagger.tight / 2, from: "end" },
        });
        gsap.from("[data-streak-badge]", {
          y: 10,
          rotation: -8,
          autoAlpha: 0,
          duration: motionDuration.settle,
          ease: motionEase.slap,
          stagger: motionStagger.base,
          delay: 0.2,
        });
        if (lit) {
          // A slow flicker, kept small so it never pulls attention from the work.
          gsap.to('[data-flame="outer"], [data-flame="inner"]', {
            scaleY: 1.06,
            scaleX: 0.97,
            transformOrigin: "50% 100%",
            duration: 0.9,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            stagger: 0.25,
          });
          gsap.fromTo(
            '[data-flame="spark"]',
            { scale: 0.4, autoAlpha: 0, transformOrigin: "50% 50%" },
            { scale: 1, autoAlpha: 1, duration: 0.6, ease: motionEase.slap, repeat: -1, repeatDelay: 2.4, yoyo: true },
          );
        }
      });
      return () => media.revert();
    },
    { scope: rootRef, dependencies: [lit], revertOnUpdate: true },
  );

  const message = streak.activeToday ? content.activeToday : streak.atRisk ? content.atRisk : content.start;
  const left = streak.nextMilestone === null ? 0 : streak.nextMilestone - streak.current;

  return (
    <section ref={rootRef} className="paper-sheet" aria-labelledby="streak-title">
      <div className="flex items-start gap-3">
        <StreakFlame lit={lit} className="size-14 shrink-0" />
        <div className="grid min-w-0 gap-0.5">
          <div className="flex items-center gap-2">
            <h2 id="streak-title" className="text-sm font-extrabold text-muted-foreground">
              {content.title}
            </h2>
            <HelpTip topic="streak" />
          </div>
          <p className="font-heading text-4xl leading-none tracking-[-0.04em]">
            <span className="tabular-nums">{streak.current}</span>{" "}
            <span className="font-sans text-sm font-extrabold tracking-normal">{content.unit(streak.current)}</span>
          </p>
          <p className="text-xs text-muted-foreground">{content.longest(streak.longest)}</p>
        </div>
      </div>

      <p
        className={cn(
          "mt-3 text-sm font-semibold",
          streak.atRisk &&
            "rounded-sm border-2 border-dashed border-foreground bg-[color-mix(in_srgb,var(--secondary)_45%,var(--paper))] px-2.5 py-1.5",
        )}
      >
        {message}
      </p>

      <ol className="mt-3 grid max-w-64 grid-cols-7 gap-1.25" aria-label={content.calendarLabel}>
        {streak.days.map((day) => (
          <li
            key={day.date}
            data-streak-dot
            className={cn("aspect-square rounded-md border-[1.5px] border-foreground bg-surface", dotStyles[day.state])}
            title={`${formatDayMonth(day.date, language)} · ${content.states[day.state]}`}
          >
            <span className="sr-only">
              {formatDayMonth(day.date, language)}: {content.states[day.state]}
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-4 grid gap-2">
        <p className="text-xs font-bold">
          {streak.nextMilestone === null ? content.allReached : content.next(left, streak.nextMilestone)}
        </p>
        {streak.nextMilestone !== null && (
          <div
            className="h-2.5 overflow-hidden rounded-full border-2 border-foreground bg-surface"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={streak.nextMilestone}
            aria-valuenow={streak.current}
            aria-label={content.next(left, streak.nextMilestone)}
          >
            <span
              className="block h-full bg-secondary"
              style={{ width: `${(streak.current / streak.nextMilestone) * 100}%` }}
            />
          </div>
        )}
        <ul className="flex flex-wrap gap-1.5" aria-label={content.badgesLabel}>
          {streakMilestones.map((milestone) => {
            const reached = streak.longest >= milestone || streak.current >= milestone;
            return (
              <li
                key={milestone}
                data-streak-badge
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border-[1.5px] px-2 py-0.5 text-xs font-bold",
                  reached
                    ? "border-foreground bg-accent text-accent-foreground shadow-control"
                    : "border-dashed border-foreground/45 text-muted-foreground",
                )}
              >
                {reached && <PiSparkleBold aria-hidden className="size-3" />}
                {content.badge(milestone)}
              </li>
            );
          })}
        </ul>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{content.rule}</p>
      {showWrappedLink && (
        <Link
          href={routes.wrapped}
          className="mt-3 inline-flex min-h-11 items-center text-sm font-extrabold underline decoration-2 underline-offset-4"
        >
          {content.openWrapped} →
        </Link>
      )}
    </section>
  );
}
