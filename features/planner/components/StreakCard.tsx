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
import { streakMilestones, type Streak } from "../domain/streak";
import { progressContent } from "../progress-content";

/** A hand-drawn flame. Lit when the streak is alive, an outline when it is not. */
export function StreakFlame({ lit, className }: { lit: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 64 72" className={cn("streak-flame", className)} data-lit={lit ? "" : undefined} aria-hidden>
      <path
        className="flame-outer"
        d="M32 4c3 10 14 16 18 28 5 15-4 33-18 34C17 67 8 55 10 41c1-9 7-14 9-21 4 6 4 10 8 12-1-10 1-20 5-28Z"
      />
      <path className="flame-inner" d="M32 34c2 6 9 9 10 17 1 8-4 13-10 13s-11-5-10-12c1-5 4-7 5-11 2 3 2 5 4 6 0-5 0-9 1-13Z" />
      <path className="flame-spark" d="M52 10l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
    </svg>
  );
}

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
        gsap.from(".streak-dot", {
          scale: 0,
          duration: motionDuration.settle,
          ease: motionEase.drop,
          stagger: { each: motionStagger.tight / 2, from: "end" },
        });
        gsap.from(".streak-badge", {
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
          gsap.to(".flame-outer, .flame-inner", {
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
            ".flame-spark",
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
    <section ref={rootRef} className="paper-sheet streak-card" aria-labelledby="streak-title">
      <div className="flex items-start gap-3">
        <StreakFlame lit={lit} className="size-14 shrink-0" />
        <div className="grid min-w-0 gap-0.5">
          <h2 id="streak-title" className="text-sm font-extrabold text-muted-foreground">
            {content.title}
          </h2>
          <p className="streak-number">
            <span className="tabular-nums">{streak.current}</span>{" "}
            <span className="streak-unit">{content.unit(streak.current)}</span>
          </p>
          <p className="text-xs text-muted-foreground">{content.longest(streak.longest)}</p>
        </div>
      </div>

      <p className="mt-3 text-sm font-semibold" data-state={streak.atRisk ? "risk" : undefined}>
        {message}
      </p>

      <ol className="streak-calendar mt-3" aria-label={content.calendarLabel}>
        {streak.days.map((day) => (
          <li
            key={day.date}
            className="streak-dot"
            data-state={day.state}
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
            className="streak-meter"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={streak.nextMilestone}
            aria-valuenow={streak.current}
            aria-label={content.next(left, streak.nextMilestone)}
          >
            <span style={{ width: `${(streak.current / streak.nextMilestone) * 100}%` }} />
          </div>
        )}
        <ul className="flex flex-wrap gap-1.5" aria-label={content.badgesLabel}>
          {streakMilestones.map((milestone) => {
            const reached = streak.longest >= milestone || streak.current >= milestone;
            return (
              <li key={milestone} className="streak-badge" data-reached={reached ? "" : undefined}>
                {reached && <PiSparkleBold aria-hidden className="size-3" />}
                {content.badge(milestone)}
              </li>
            );
          })}
        </ul>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{content.rule}</p>
      {showWrappedLink && (
        <Link href={routes.wrapped} className="streak-link mt-3">
          {content.openWrapped} →
        </Link>
      )}
    </section>
  );
}
