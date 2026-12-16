"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionQuery, motionStagger, scrollStart } from "@/lib/motion";
import type { Language } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { formatDayMonth, formatHours, plannerContent } from "../content";
import { taskContent } from "../task-content";
import type { WeekSummary } from "../domain/schedule";
import HelpTip from "./HelpTip";
import { CellRow, StatusChip, minutesToCells, type CellState } from "./primitives";

const weeksShown = 4;

/**
 * Four weeks as cell bars: dashed cells are free time, filled cells are
 * planned work, and work beyond capacity spills over in Nuit Blanche. The
 * status is always written out, never left to color alone.
 */
export default function WeekStrip({
  weeks,
  language,
}: {
  weeks: WeekSummary[];
  language: Language;
}) {
  const content = plannerContent[language];
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.utils.toArray<HTMLElement>("[data-week]").forEach((week) => {
          gsap.from(week.querySelectorAll("[data-cell]"), {
            autoAlpha: 0,
            scale: 0.4,
            duration: motionDuration.press,
            ease: motionEase.settle,
            stagger: motionStagger.tight / 2,
            scrollTrigger: { trigger: week, start: scrollStart.enter, once: true },
          });
        });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className="paper-plain" aria-labelledby="week-strip-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 id="week-strip-title" className="sheet-title">
              {content.weeks.title}
            </h2>
            <HelpTip topic="week" />
          </div>
          <p className="sheet-intro">{content.weeks.intro}</p>
        </div>
        <Link
          href={routes.schedule}
          className="inline-flex min-h-11 items-center text-sm font-extrabold text-primary underline underline-offset-4 hover:decoration-2"
        >
          {content.weeks.openSchedule}
        </Link>
      </div>

      <ol className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {weeks.slice(0, weeksShown).map((week, index) => (
          <WeekCard
            key={week.weekStart}
            week={week}
            label={
              index === 0
                ? content.weeks.thisWeek
                : content.weeks.weekOf(formatDayMonth(week.weekStart, language))
            }
            language={language}
          />
        ))}
      </ol>
    </section>
  );
}

function WeekCard({
  week,
  label,
  language,
}: {
  week: WeekSummary;
  label: string;
  language: Language;
}) {
  const content = plannerContent[language];
  const capacityCells = minutesToCells(week.capacityMinutes ?? 0);
  const loadCells = minutesToCells(week.loadMinutes);
  const filled = Math.min(loadCells, capacityCells);
  const fillState: CellState = week.status ?? "planned";
  const cells: { state: CellState; count: number }[] = [
    { state: fillState, count: filled },
    { state: "empty", count: Math.max(0, capacityCells - loadCells) },
    { state: "over", count: Math.max(0, loadCells - capacityCells) },
  ];

  return (
    <li data-week className="grid content-start gap-2.5 rounded-md border-2 border-foreground bg-paper p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-extrabold">{label}</span>
        <StatusChip
          status={week.status}
          label={week.status ? content.status[week.status] : content.noCapacityStatus}
        />
      </div>
      {week.capacityMinutes ? (
        <>
          <CellRow size={11} cells={cells} className="max-w-[calc(8*14px)]" />
          <p className="text-sm tabular-nums">
            {content.weeks.loadOf(
              formatHours(week.loadMinutes, language),
              formatHours(week.capacityMinutes, language),
            )}
          </p>
          {week.score !== null && (
            <p className="text-sm">
              {taskContent[language].score.label}{" "}
              <span className="font-extrabold tabular-nums">{week.score}</span>
            </p>
          )}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{content.weeks.noCapacity}</p>
      )}
    </li>
  );
}
