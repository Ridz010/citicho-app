"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { todayIn } from "../domain/dates";
import { buildWrapped, periodDays, type WrappedPeriod } from "../domain/wrapped";
import { progressContent } from "../progress-content";
import type { PlannerSnapshot } from "../server/queries";
import { DemoTape } from "./PlanSide";
import { EmptyNote, PageHeading } from "./primitives";
import StreakCard from "./StreakCard";
import WrappedShare from "./WrappedShare";
import WrappedStory, { buildSlides } from "./WrappedStory";

/**
 * "Wrapped": the last 7 or 28 days as story cards, the streak beside them,
 * and a share panel with an image made for stories and chat apps.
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
  const slides = useMemo(() => buildSlides(wrapped, language), [wrapped, language]);
  // A period with no worked minutes has nothing to recap or share (no "0j 0m" card).
  const hasAnything = wrapped.totalMinutes > 0;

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
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <WrappedStory key={period} slides={slides} language={language} />
          <div className="grid gap-6">
            <WrappedShare
              wrapped={wrapped}
              language={language}
              summary={content.summary(slides.map((slide) => slide.line))}
            />
            <StreakCard streak={snapshot.streak} language={language} showWrappedLink={false} />
          </div>
        </div>
      )}
    </div>
  );
}
