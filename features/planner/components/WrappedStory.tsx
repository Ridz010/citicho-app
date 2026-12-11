"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { PiArrowClockwiseBold, PiCaretLeftBold, PiCaretRightBold, PiPauseBold, PiPlayBold } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import {
  BulbSticker,
  BurstSticker,
  CurlArrowDoodle,
  HeartSticker,
  SmileDoodle,
  SparkleSticker,
} from "@/components/ui/Stickers";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionEase } from "@/lib/motion";
import type { Language } from "@/lib/preferences";
import { taskRoute } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { formatDayMonth, formatHours } from "../content";
import { periodDays, type Wrapped } from "../domain/wrapped";
import { progressContent, weekdayNames, wrappedTrend } from "../progress-content";

const slideSeconds = 5.5;

type Tone = "yellow" | "green" | "paper" | "ink" | "lilac" | "pink";

const toneStyles: Record<Tone, string> = {
  yellow: "bg-(--first-colors-of-spring)",
  green: "bg-(--mantis)",
  paper: "bg-(--praxeti-white)",
  ink: "bg-(--midnight-mirage) text-(--praxeti-white) shadow-[6px_6px_0_var(--first-colors-of-spring)]",
  lilac: "bg-[#d9d2f5]",
  pink: "bg-[#f8c9d4]",
};

export interface Slide {
  key: string;
  tone: Tone;
  body: ReactNode;
  /** One plain line for the copied summary. */
  line: string;
}

// --- Slide type -------------------------------------------------------------

const sticker = "pointer-events-none absolute";

function Kicker({ children }: { children: ReactNode }) {
  return (
    <p
      data-pop
      className="justify-self-start rounded-full border-2 border-current px-2.5 py-0.5 text-xs font-extrabold tracking-[0.04em] uppercase"
    >
      {children}
    </p>
  );
}

function Headline({ children }: { children: ReactNode }) {
  return (
    <p data-rise className="font-heading text-[clamp(1.75rem,7vw,2.4rem)] leading-[1.05] tracking-[-0.04em] wrap-anywhere">
      {children}
    </p>
  );
}

function Big({ children, count, suffix }: { children: ReactNode; count?: number; suffix?: string }) {
  return (
    <p
      data-count={count}
      data-suffix={suffix}
      className="font-heading text-[clamp(3.5rem,15vw,5.5rem)] leading-[0.9] tracking-[-0.05em] tabular-nums"
    >
      {children}
    </p>
  );
}

function Body({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p data-rise className={cn("text-base leading-[1.45] font-semibold", className)}>
      {children}
    </p>
  );
}

function Trend({ children }: { children: ReactNode }) {
  return (
    <p
      data-pop
      className="justify-self-start rounded-[10px] border-2 border-(--midnight-mirage) bg-(--praxeti-white) px-3 py-1.5 text-sm font-extrabold text-(--midnight-mirage) shadow-[3px_3px_0_var(--midnight-mirage)]"
    >
      {children}
    </p>
  );
}

/** Hours per day of the period as small bars; the best day is yellow. */
function DayBars({ wrapped }: { wrapped: Wrapped }) {
  const peak = Math.max(60, ...wrapped.days.map((day) => day.minutes));
  return (
    <div
      aria-hidden
      className={cn(
        "flex h-22 items-end rounded-xl border-2 border-current bg-(--praxeti-white)/60 p-2",
        wrapped.days.length > 7 ? "gap-0.5" : "gap-1.25",
      )}
    >
      {wrapped.days.map((day) => (
        <span key={day.date} className="flex h-full flex-1 items-end">
          <i
            data-day-bar
            style={{ height: `${Math.max(4, (day.minutes / peak) * 100)}%` }}
            className={cn(
              "block w-full rounded-t-sm rounded-b-[2px] border-[1.5px] border-(--midnight-mirage)",
              day.minutes === 0
                ? "border-dashed bg-transparent"
                : wrapped.bestDay?.date === day.date
                  ? "bg-(--first-colors-of-spring)"
                  : "bg-(--mantis)",
            )}
          />
        </span>
      ))}
    </div>
  );
}

// --- Slides -----------------------------------------------------------------

export function buildSlides(wrapped: Wrapped, language: Language): Slide[] {
  const content = progressContent[language].wrapped;
  const hours = (minutes: number) => formatHours(minutes, language);
  const periodName = content.periods[wrapped.period];
  const persona = content.persona.names[wrapped.persona];
  const range = content.range(formatDayMonth(wrapped.from, language), formatDayMonth(wrapped.to, language));
  const trend = wrappedTrend(wrapped, language);

  const effortTrend =
    wrapped.averageEffort === null || wrapped.previousAverageEffort === null
      ? null
      : wrapped.averageEffort < wrapped.previousAverageEffort
        ? content.effort.lighter
        : wrapped.averageEffort > wrapped.previousAverageEffort
          ? content.effort.heavier
          : content.effort.steady;

  const rhythmLines = [
    content.rhythm.activeDays(wrapped.activeDays, periodDays[wrapped.period]),
    wrapped.bestDay &&
      content.rhythm.bestDay(formatDayMonth(wrapped.bestDay.date, language), hours(wrapped.bestDay.minutes)),
    wrapped.topWeekday && content.rhythm.topWeekday(weekdayNames[language][wrapped.topWeekday - 1]),
    wrapped.longestStreak > 0 && content.rhythm.streak(wrapped.longestStreak),
  ].filter((line): line is string => Boolean(line));

  return [
    {
      key: "cover",
      tone: "yellow",
      line: range,
      body: (
        <>
          <SparkleSticker className={cn(sticker, "top-[12%] right-[8%] w-20")} />
          <BurstSticker className={cn(sticker, "bottom-[8%] -left-[6%] w-24")} />
          <SmileDoodle className={cn(sticker, "right-[14%] bottom-[18%] w-12")} />
          <Kicker>{content.cover.kicker}</Kicker>
          <Headline>{content.cover.title(periodName)}</Headline>
          <Body>{range}</Body>
          <Body className="text-sm opacity-80">{content.cover.body}</Body>
        </>
      ),
    },
    {
      key: "hours",
      tone: "green",
      line: `${content.hours.kicker}: ${hours(wrapped.totalMinutes)} (${trend})`,
      body: (
        <>
          <SparkleSticker fill="var(--praxeti-white)" className={cn(sticker, "top-[14%] right-[10%] w-14")} />
          <CurlArrowDoodle className={cn(sticker, "right-[6%] bottom-[10%] w-24")} />
          <Kicker>{content.hours.kicker}</Kicker>
          <Big count={wrapped.totalMinutes / 60} suffix={language === "en" ? " h" : " jam"}>
            {hours(wrapped.totalMinutes)}
          </Big>
          <Body>{content.hours.body(wrapped.sessions, wrapped.focusSessions)}</Body>
          <Trend>{trend}</Trend>
        </>
      ),
    },
    {
      key: "rhythm",
      tone: "paper",
      line: rhythmLines.join(" · ") || content.rhythm.none,
      body: (
        <>
          <BulbSticker className={cn(sticker, "top-[9%] right-[7%] w-20")} />
          <Kicker>{content.rhythm.kicker}</Kicker>
          <DayBars wrapped={wrapped} />
          {rhythmLines.length > 0 ? (
            <ul className="grid gap-2.5">
              {rhythmLines.map((line) => (
                <li
                  key={line}
                  data-rise
                  className="rounded-xl border-2 border-current bg-(--praxeti-white)/55 px-3 py-2.5 font-bold"
                >
                  {line}
                </li>
              ))}
            </ul>
          ) : (
            <Body>{content.rhythm.none}</Body>
          )}
        </>
      ),
    },
    {
      key: "task",
      tone: "lilac",
      line: wrapped.topTask
        ? `${content.task.kicker}: ${wrapped.topTask.title} (${hours(wrapped.topTask.minutes)})`
        : content.task.none,
      body: (
        <>
          <BurstSticker fill="var(--first-colors-of-spring)" className={cn(sticker, "top-[10%] right-[6%] w-20")} />
          <Kicker>{content.task.kicker}</Kicker>
          {wrapped.topTask ? (
            <>
              <Headline>
                <Link href={taskRoute(wrapped.topTask.id)} className="relative z-3 underline decoration-2 underline-offset-4">
                  {wrapped.topTask.title}
                </Link>
              </Headline>
              <Body>{content.task.body(hours(wrapped.topTask.minutes))}</Body>
            </>
          ) : (
            <Body>{content.task.none}</Body>
          )}
        </>
      ),
    },
    {
      key: "finished",
      tone: "pink",
      line:
        wrapped.tasksFinished > 0
          ? `${content.finished.kicker}: ${content.finished.count(wrapped.tasksFinished)}, ${content.finished.onTime(wrapped.tasksFinishedOnTime, wrapped.tasksFinished)}`
          : content.finished.none,
      body: (
        <>
          <HeartSticker className={cn(sticker, "top-[12%] right-[10%] w-16")} />
          <SparkleSticker className={cn(sticker, "bottom-[12%] left-[8%] w-12")} />
          <Kicker>{content.finished.kicker}</Kicker>
          {wrapped.tasksFinished > 0 ? (
            <>
              <Big count={wrapped.tasksFinished}>{wrapped.tasksFinished}</Big>
              <Body>{content.finished.onTime(wrapped.tasksFinishedOnTime, wrapped.tasksFinished)}</Body>
            </>
          ) : (
            <Body>{content.finished.none}</Body>
          )}
        </>
      ),
    },
    {
      key: "effort",
      tone: "paper",
      line:
        wrapped.averageEffort === null
          ? content.effort.none
          : `${content.effort.kicker}: ${content.effort.value(String(wrapped.averageEffort))}`,
      body: (
        <>
          <SmileDoodle className={cn(sticker, "top-[12%] right-[10%] w-14")} />
          <Kicker>{content.effort.kicker}</Kicker>
          {wrapped.averageEffort === null ? (
            <Body>{content.effort.none}</Body>
          ) : (
            <>
              <Big>{content.effort.value(String(wrapped.averageEffort))}</Big>
              {effortTrend && <Trend>{effortTrend}</Trend>}
            </>
          )}
        </>
      ),
    },
    {
      key: "persona",
      tone: "ink",
      line: `${content.persona.kicker}: ${persona.name}`,
      body: (
        <>
          <SparkleSticker className={cn(sticker, "top-[8%] right-[8%] w-20")} />
          <BurstSticker fill="var(--mantis)" className={cn(sticker, "-right-[4%] bottom-[6%] w-16")} />
          <Kicker>{content.persona.kicker}</Kicker>
          <Headline>{persona.name}</Headline>
          <Body>{persona.body}</Body>
        </>
      ),
    },
  ];
}

// --- Story ------------------------------------------------------------------

/**
 * The cards as a story. They advance on their own (paused on hover, focus or
 * the pause button, and never with reduced motion); arrows, taps and the
 * keyboard move between them.
 */
export default function WrappedStory({ slides, language }: { slides: Slide[]; language: Language }) {
  const content = progressContent[language].wrapped;
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const last = slides.length - 1;
  const autoplay = !reduced && !paused && !hovered && index < last;

  const go = useCallback((next: number) => setIndex(Math.max(0, Math.min(last, next))), [last]);

  // Each card plays its entrance once it is shown.
  useGSAP(
    () => {
      if (reduced) return;
      const card = stageRef.current?.querySelector<HTMLElement>(`[data-slide="${index}"]`);
      if (!card) return;
      const timeline = gsap.timeline();
      timeline
        .from(card, { scale: 0.94, rotation: index % 2 ? 1.5 : -1.5, autoAlpha: 0, duration: 0.45, ease: motionEase.settle })
        .from(card.querySelectorAll("[data-pop]"), { scale: 0.6, autoAlpha: 0, duration: 0.4, ease: motionEase.slap, stagger: 0.1 }, "-=0.2")
        .from(card.querySelectorAll("[data-rise]"), { y: 18, autoAlpha: 0, duration: 0.45, ease: motionEase.settle, stagger: 0.08 }, "<")
        .from(card.querySelectorAll(".sticker"), { scale: 0, rotation: -40, duration: 0.6, ease: motionEase.drop, stagger: 0.08 }, "<")
        .from(card.querySelectorAll(".sticker [data-draw]"), { drawSVG: "0%", duration: 0.6, stagger: 0.05 }, "<");

      card.querySelectorAll<HTMLElement>("[data-count]").forEach((element) => {
        const target = Number(element.dataset.count);
        const suffix = element.dataset.suffix ?? "";
        const decimals = Number.isInteger(target) ? 0 : 1;
        const finalText = element.textContent;
        const counter = { value: 0 };
        timeline.to(
          counter,
          {
            value: target,
            duration: 1.1,
            ease: "power2.out",
            onUpdate: () => {
              element.textContent = `${counter.value.toLocaleString(language === "en" ? "en-US" : "id-ID", {
                maximumFractionDigits: decimals,
                minimumFractionDigits: decimals,
              })}${suffix}`;
            },
            onComplete: () => {
              element.textContent = finalText;
            },
          },
          0.2,
        );
      });

      const bars = card.querySelectorAll("[data-day-bar]");
      if (bars.length) timeline.from(bars, { scaleY: 0, transformOrigin: "50% 100%", duration: 0.5, ease: motionEase.drop, stagger: 0.03 }, 0.25);
    },
    { scope: stageRef, dependencies: [index, reduced], revertOnUpdate: true },
  );

  // The progress bar of the current card fills; when it is full, the next card
  // shows. A plain effect, so every change of card or pause kills the old tween.
  useEffect(() => {
    const fill = stageRef.current?.querySelector<HTMLElement>(`[data-bar="${index}"] > i`);
    if (!fill) return;
    if (!autoplay) {
      // Paused keeps the bar where it stopped; without autoplay it is simply full.
      if (reduced || index === last) gsap.set(fill, { width: "100%" });
      return;
    }
    const tween = gsap.to(fill, {
      width: "100%",
      duration: slideSeconds * (1 - fill.offsetWidth / Math.max(1, fill.parentElement?.offsetWidth ?? 1)),
      ease: "none",
      onComplete: () => go(index + 1),
    });
    return () => {
      tween.kill();
    };
  }, [index, autoplay, reduced, last, go]);

  useEffect(() => {
    // Bars before the current card are full, bars after it are empty.
    stageRef.current?.querySelectorAll<HTMLElement>("[data-bar]").forEach((bar) => {
      const position = Number(bar.dataset.bar);
      const fill = bar.querySelector("i");
      if (fill && position !== index) gsap.set(fill, { width: position < index ? "100%" : "0%" });
    });
  }, [index]);

  const tapClass =
    "absolute inset-y-0 top-8 z-2 w-[30%] cursor-pointer border-0 bg-transparent focus-visible:rounded-[20px] focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-ring";

  return (
    <div className="grid gap-4">
      <div
        ref={stageRef}
        className="relative mx-auto grid aspect-9/15 max-h-[calc(100dvh-12rem)] min-h-120 w-full max-w-104"
        role="region"
        aria-roledescription="carousel"
        aria-label={content.emphasis}
        tabIndex={0}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHovered(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") go(index + 1);
          if (event.key === "ArrowLeft") go(index - 1);
        }}
      >
        <div aria-hidden className="absolute inset-x-3 top-3 z-3 flex gap-1">
          {slides.map((slide, position) => (
            <span key={slide.key} data-bar={position} className="h-1.25 flex-1 overflow-hidden rounded-full bg-(--midnight-mirage)/20">
              <i className={cn("block h-full bg-(--midnight-mirage)", position < index ? "w-full" : "w-0")} />
            </span>
          ))}
        </div>
        {slides.map((slide, position) => (
          <article
            key={slide.key}
            data-slide={position}
            hidden={position !== index}
            aria-roledescription="slide"
            aria-label={content.slideOf(position + 1, slides.length)}
            className={cn(
              "relative grid content-center gap-4 overflow-hidden rounded-[22px] border-[2.5px] border-(--midnight-mirage) px-7 pt-12 pb-8 text-(--midnight-mirage) shadow-[6px_6px_0_var(--midnight-mirage)] [grid-area:1/1]",
              toneStyles[slide.tone],
            )}
          >
            {slide.body}
          </article>
        ))}
        <button type="button" className={cn(tapClass, "left-0")} aria-label={content.previous} onClick={() => go(index - 1)} disabled={index === 0} />
        <button type="button" className={cn(tapClass, "right-0")} aria-label={content.next} onClick={() => go(index + 1)} disabled={index === last} />
      </div>

      <p className="text-center text-sm font-bold tabular-nums" aria-live="polite">
        {content.slideOf(index + 1, slides.length)}
      </p>

      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" variant="outline" size="icon" className="size-11" aria-label={content.previous} disabled={index === 0} onClick={() => go(index - 1)}>
          <PiCaretLeftBold aria-hidden />
        </Button>
        {!reduced && index < last && (
          <Button type="button" variant="outline" size="lg" className="h-11" onClick={() => setPaused((value) => !value)} aria-pressed={paused}>
            {paused ? <PiPlayBold aria-hidden /> : <PiPauseBold aria-hidden />}
            {paused ? content.play : content.pause}
          </Button>
        )}
        {index === last && (
          <Button type="button" variant="outline" size="lg" className="h-11" onClick={() => go(0)}>
            <PiArrowClockwiseBold aria-hidden />
            {content.restart}
          </Button>
        )}
        <Button type="button" variant="outline" size="icon" className="size-11" aria-label={content.next} disabled={index === last} onClick={() => go(index + 1)}>
          <PiCaretRightBold aria-hidden />
        </Button>
      </div>
    </div>
  );
}
