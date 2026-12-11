"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  PiArrowClockwiseBold,
  PiCaretLeftBold,
  PiCaretRightBold,
  PiCopyBold,
  PiPauseBold,
  PiPlayBold,
} from "react-icons/pi";
import { toast } from "sonner";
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
import { useLanguage, type Language } from "@/lib/preferences";
import { routes, taskRoute } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { formatDayMonth, formatHours } from "../content";
import { todayIn } from "../domain/dates";
import { buildWrapped, periodDays, type Wrapped, type WrappedPeriod } from "../domain/wrapped";
import { progressContent, weekdayNames } from "../progress-content";
import type { PlannerSnapshot } from "../server/queries";
import { DemoTape } from "./PlanSide";
import { EmptyNote, PageHeading } from "./primitives";
import StreakCard from "./StreakCard";

const slideSeconds = 5.5;

type Tone = "yellow" | "green" | "paper" | "ink" | "lilac" | "pink";

interface Slide {
  key: string;
  tone: Tone;
  body: ReactNode;
  /** One plain line for the copied summary. */
  line: string;
}

/**
 * "Wrapped": the last 7 or 28 days as story cards. Cards advance on their own
 * (paused on hover, focus or the pause button, and never with reduced
 * motion); arrows, taps and the keyboard move between them. The last card
 * names a study style and copies a text summary to share.
 */
export default function WrappedView({ snapshot }: { snapshot: PlannerSnapshot }) {
  const language = useLanguage();
  const content = progressContent[language].wrapped;
  const [period, setPeriod] = useState<WrappedPeriod>("week");

  const wrapped = useMemo(
    () =>
      buildWrapped({
        period,
        today: snapshot.today,
        entries: snapshot.progress,
        tasks: snapshot.deadlines,
        workDays: snapshot.profile.workDays,
        timeZoneDate: (timestamp) => todayIn(snapshot.profile.timeZone, new Date(timestamp)),
      }),
    [period, snapshot],
  );
  const hasAnything = snapshot.progress.some((entry) => entry.minutes > 0);

  return (
    <div className="app-page">
      {snapshot.account.isDemo && <DemoTape language={language} />}
      <PageHeading lead={content.title} emphasis={content.emphasis} intro={content.intro} />

      <div role="group" aria-label={content.periodLabel} className="flex flex-wrap gap-1.5">
        {(Object.keys(periodDays) as WrappedPeriod[]).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={period === option}
            onClick={() => setPeriod(option)}
            className={cn(
              "min-h-11 rounded-sm border-2 px-4 text-sm font-bold",
              period === option
                ? "border-foreground bg-foreground text-background"
                : "border-transparent hover:border-foreground",
            )}
          >
            {content.periods[option]}
          </button>
        ))}
      </div>

      {!hasAnything ? (
        <EmptyNote title={content.empty.title} body={content.empty.body}>
          <Button asChild variant="secondary" size="lg" className="h-11">
            <Link href={routes.dashboard}>{content.empty.action}</Link>
          </Button>
        </EmptyNote>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
          <WrappedStory key={period} wrapped={wrapped} language={language} />
          <StreakCard streak={snapshot.streak} language={language} showWrappedLink={false} />
        </div>
      )}
    </div>
  );
}

function useSlides(wrapped: Wrapped, language: Language): Slide[] {
  const content = progressContent[language].wrapped;
  const hours = (minutes: number) => formatHours(minutes, language);
  const periodName = content.periods[wrapped.period];
  const persona = content.persona.names[wrapped.persona];
  const length = periodDays[wrapped.period];

  const trend =
    wrapped.changePercent === null
      ? content.hours.firstPeriod
      : wrapped.changePercent > 0
        ? content.hours.up(wrapped.changePercent)
        : wrapped.changePercent < 0
          ? content.hours.down(Math.abs(wrapped.changePercent))
          : content.hours.same;

  const effortTrend =
    wrapped.averageEffort === null || wrapped.previousAverageEffort === null
      ? null
      : wrapped.averageEffort < wrapped.previousAverageEffort
        ? content.effort.lighter
        : wrapped.averageEffort > wrapped.previousAverageEffort
          ? content.effort.heavier
          : content.effort.steady;

  const rhythmLines = [
    content.rhythm.activeDays(wrapped.activeDays, length),
    wrapped.bestDay &&
      content.rhythm.bestDay(formatDayMonth(wrapped.bestDay.date, language), hours(wrapped.bestDay.minutes)),
    wrapped.topWeekday && content.rhythm.topWeekday(weekdayNames[language][wrapped.topWeekday - 1]),
    wrapped.longestStreak > 0 && content.rhythm.streak(wrapped.longestStreak),
  ].filter((line): line is string => Boolean(line));

  return [
    {
      key: "cover",
      tone: "yellow",
      line: content.range(formatDayMonth(wrapped.from, language), formatDayMonth(wrapped.to, language)),
      body: (
        <>
          <SparkleSticker className="wrapped-sticker w-20" style={{ top: "12%", right: "8%" }} />
          <BurstSticker className="wrapped-sticker w-24" style={{ bottom: "8%", left: "-6%" }} />
          <SmileDoodle className="wrapped-sticker w-12" style={{ bottom: "18%", right: "14%" }} />
          <p className="wrapped-kicker" data-pop>
            {content.cover.kicker}
          </p>
          <p className="wrapped-headline" data-rise>
            {content.cover.title(periodName)}
          </p>
          <p className="wrapped-body" data-rise>
            {content.range(formatDayMonth(wrapped.from, language), formatDayMonth(wrapped.to, language))}
          </p>
          <p className="wrapped-body text-sm opacity-80" data-rise>
            {content.cover.body}
          </p>
        </>
      ),
    },
    {
      key: "hours",
      tone: "green",
      line: `${content.hours.kicker}: ${hours(wrapped.totalMinutes)} (${trend})`,
      body: (
        <>
          <SparkleSticker className="wrapped-sticker w-14" fill="var(--praxeti-white)" style={{ top: "14%", right: "10%" }} />
          <CurlArrowDoodle className="wrapped-sticker w-24" style={{ bottom: "10%", right: "6%" }} />
          <p className="wrapped-kicker" data-pop>
            {content.hours.kicker}
          </p>
          <p className="wrapped-big tabular-nums" data-count={wrapped.totalMinutes / 60} data-suffix={language === "en" ? " h" : " jam"}>
            {hours(wrapped.totalMinutes)}
          </p>
          <p className="wrapped-body" data-rise>
            {content.hours.body(wrapped.sessions, wrapped.focusSessions)}
          </p>
          <p className="wrapped-trend" data-pop>
            {trend}
          </p>
        </>
      ),
    },
    {
      key: "rhythm",
      tone: "paper",
      line: rhythmLines.join(" · ") || content.rhythm.none,
      body: (
        <>
          <BulbSticker className="wrapped-sticker w-20" style={{ top: "9%", right: "7%" }} />
          <p className="wrapped-kicker" data-pop>
            {content.rhythm.kicker}
          </p>
          <DayBars wrapped={wrapped} />
          {rhythmLines.length > 0 ? (
            <ul className="wrapped-list">
              {rhythmLines.map((line) => (
                <li key={line} data-rise>
                  {line}
                </li>
              ))}
            </ul>
          ) : (
            <p className="wrapped-body">{content.rhythm.none}</p>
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
          <BurstSticker className="wrapped-sticker w-20" fill="var(--first-colors-of-spring)" style={{ top: "10%", right: "6%" }} />
          <p className="wrapped-kicker" data-pop>
            {content.task.kicker}
          </p>
          {wrapped.topTask ? (
            <>
              <p className="wrapped-headline" data-rise>
                <Link href={taskRoute(wrapped.topTask.id)} className="relative z-3 underline decoration-2 underline-offset-4">
                  {wrapped.topTask.title}
                </Link>
              </p>
              <p className="wrapped-body" data-rise>
                {content.task.body(hours(wrapped.topTask.minutes))}
              </p>
            </>
          ) : (
            <p className="wrapped-body">{content.task.none}</p>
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
          <HeartSticker className="wrapped-sticker w-16" style={{ top: "12%", right: "10%" }} />
          <SparkleSticker className="wrapped-sticker w-12" style={{ bottom: "12%", left: "8%" }} />
          <p className="wrapped-kicker" data-pop>
            {content.finished.kicker}
          </p>
          {wrapped.tasksFinished > 0 ? (
            <>
              <p className="wrapped-big tabular-nums" data-count={wrapped.tasksFinished}>
                {wrapped.tasksFinished}
              </p>
              <p className="wrapped-body" data-rise>
                {content.finished.onTime(wrapped.tasksFinishedOnTime, wrapped.tasksFinished)}
              </p>
            </>
          ) : (
            <p className="wrapped-body">{content.finished.none}</p>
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
          <SmileDoodle className="wrapped-sticker w-14" style={{ top: "12%", right: "10%" }} />
          <p className="wrapped-kicker" data-pop>
            {content.effort.kicker}
          </p>
          {wrapped.averageEffort === null ? (
            <p className="wrapped-body">{content.effort.none}</p>
          ) : (
            <>
              <p className="wrapped-big tabular-nums">{content.effort.value(String(wrapped.averageEffort))}</p>
              {effortTrend && (
                <p className="wrapped-trend" data-pop>
                  {effortTrend}
                </p>
              )}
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
          <SparkleSticker className="wrapped-sticker w-20" style={{ top: "8%", right: "8%" }} />
          <BurstSticker className="wrapped-sticker w-16" fill="var(--mantis)" style={{ bottom: "6%", right: "-4%" }} />
          <p className="wrapped-kicker" data-pop>
            {content.persona.kicker}
          </p>
          <p className="wrapped-headline" data-rise>
            {persona.name}
          </p>
          <p className="wrapped-body" data-rise>
            {persona.body}
          </p>
        </>
      ),
    },
  ];
}

/** Hours per day of the period as small bars, the tallest is the best day. */
function DayBars({ wrapped }: { wrapped: Wrapped }) {
  const peak = Math.max(60, ...wrapped.days.map((day) => day.minutes));
  return (
    <div className="wrapped-daybars" aria-hidden data-count={wrapped.days.length > 7 ? "many" : undefined}>
      {wrapped.days.map((day) => (
        <span key={day.date} className="wrapped-daybar" data-best={wrapped.bestDay?.date === day.date ? "" : undefined}>
          <i style={{ height: `${Math.max(4, (day.minutes / peak) * 100)}%` }} data-empty={day.minutes === 0 ? "" : undefined} />
        </span>
      ))}
    </div>
  );
}

function WrappedStory({ wrapped, language }: { wrapped: Wrapped; language: Language }) {
  const content = progressContent[language].wrapped;
  const slides = useSlides(wrapped, language);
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
        .from(
          card.querySelectorAll(".wrapped-sticker"),
          { scale: 0, rotation: -40, duration: 0.6, ease: motionEase.drop, stagger: 0.08 },
          "<",
        )
        .from(card.querySelectorAll(".wrapped-sticker [data-draw]"), { drawSVG: "0%", duration: 0.6, stagger: 0.05 }, "<");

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

      const bars = card.querySelectorAll(".wrapped-daybar > i");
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

  async function copySummary() {
    const text = content.summary(slides.map((slide) => slide.line));
    try {
      await navigator.clipboard.writeText(text);
      toast.success(content.copied);
    } catch {
      toast.error(content.copyFailed);
    }
  }

  return (
    <div className="grid gap-4">
      <div
        ref={stageRef}
        className="wrapped-stage"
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
        <div className="wrapped-bars" aria-hidden>
          {slides.map((slide, position) => (
            <span key={slide.key} data-bar={position} data-done={position < index ? "" : undefined}>
              <i />
            </span>
          ))}
        </div>
        {slides.map((slide, position) => (
          <article
            key={slide.key}
            data-slide={position}
            className="wrapped-card"
            data-tone={slide.tone}
            hidden={position !== index}
            aria-roledescription="slide"
            aria-label={content.slideOf(position + 1, slides.length)}
            style={{ gridArea: "1 / 1" }}
          >
            {slide.body}
          </article>
        ))}
        <button type="button" className="wrapped-tap" data-side="prev" aria-label={content.previous} onClick={() => go(index - 1)} disabled={index === 0} />
        <button type="button" className="wrapped-tap" data-side="next" aria-label={content.next} onClick={() => go(index + 1)} disabled={index === last} />
      </div>

      <p className="text-center text-sm font-bold tabular-nums" aria-live="polite">
        {content.slideOf(index + 1, slides.length)}
      </p>

      <div className="wrapped-controls">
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
        <Button type="button" variant="secondary" size="lg" className="h-11" onClick={copySummary}>
          <PiCopyBold aria-hidden />
          {content.share}
        </Button>
        <Button type="button" variant="outline" size="icon" className="size-11" aria-label={content.next} disabled={index === last} onClick={() => go(index + 1)}>
          <PiCaretRightBold aria-hidden />
        </Button>
      </div>
    </div>
  );
}
