"use client";

import Link from "next/link";
import { useTransition } from "react";
import { PiWarningBold } from "react-icons/pi";
import { toast } from "sonner";
import type { Language } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { resetDemoData } from "../actions";
import { formatHours, plannerContent, relativeDue } from "../content";
import { daysBetween } from "../domain/dates";
import { remainingMinutes, type Unallocated } from "../domain/schedule";
import type { StoredDeadline } from "../server/repository";
import { CellRow, DueFlag, minutesToCells } from "./primitives";

const upcomingShown = 4;

const linkClass =
  "inline-flex min-h-11 items-center text-sm font-extrabold text-primary underline underline-offset-4 hover:decoration-2";

/** Yellow tape across the top of every screen while using the demo account. */
export function DemoTape({ language }: { language: Language }) {
  const content = plannerContent[language].demoBanner;
  const [pending, startTransition] = useTransition();

  function reset() {
    startTransition(async () => {
      const result = await resetDemoData({ language });
      if (result.ok) toast.success(content.done);
      else toast.error(plannerContent[language].errors[result.code] ?? plannerContent[language].errors.save_failed);
    });
  }

  return (
    <div className="demo-tape" role="note">
      <span className="demo-tape-label">{content.label}</span>
      {/* Wraps onto its own line on narrow screens instead of shrinking to one word per line. */}
      <span className="min-w-0 flex-[1_1_16rem]">{content.body}</span>
      <button type="button" className="demo-tape-reset" disabled={pending} onClick={reset}>
        {pending ? content.resetting : content.reset}
      </button>
    </div>
  );
}

/** Work the schedule could not place, with the two ways to make it fit. */
export function UnplannedList({
  items,
  deadlines,
  language,
}: {
  items: Unallocated[];
  deadlines: StoredDeadline[];
  language: Language;
}) {
  const content = plannerContent[language].unplanned;
  const titleOf = new Map(deadlines.map((deadline) => [deadline.id, deadline.title]));
  if (items.length === 0) return null;

  return (
    <section className="paper-plain border-overload" aria-labelledby="unplanned-title">
      <h2 id="unplanned-title" className="sheet-title flex items-center gap-2">
        <PiWarningBold aria-hidden className="size-5 text-overload dark:text-accent" />
        {content.title}
      </h2>
      <p className="sheet-intro">{content.intro}</p>
      <ul className="ledger mt-2">
        {items.map((item) => (
          <li key={`${item.deadlineId}-${item.reason}`} className="ledger-row md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <div className="min-w-0">
              <p className="font-bold wrap-break-word">
                {titleOf.get(item.deadlineId)}{" "}
                <span className="font-semibold tabular-nums">· {formatHours(item.minutes, language)}</span>
              </p>
              <p className="text-sm text-muted-foreground">{content.reasons[item.reason]}</p>
            </div>
            <div className="flex flex-wrap gap-x-4">
              <Link href={routes.deadlines} className={linkClass}>
                {content.fixDate}
              </Link>
              <Link
                href={item.reason === "capacity_missing" ? routes.settings : routes.schedule}
                className={linkClass}
              >
                {content.fixCapacity}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The next few deadlines with how much of each is already done. */
export function UpcomingList({
  deadlines,
  today,
  language,
}: {
  deadlines: StoredDeadline[];
  today: string;
  language: Language;
}) {
  const content = plannerContent[language];
  const upcoming = deadlines
    .filter((deadline) => remainingMinutes(deadline) > 0)
    .slice(0, upcomingShown);

  return (
    <section className="paper-plain" aria-labelledby="upcoming-title">
      <h2 id="upcoming-title" className="sheet-title">
        {content.upcoming.title}
      </h2>
      {upcoming.length === 0 ? (
        <p className="sheet-intro">{content.upcoming.empty}</p>
      ) : (
        <ul className="ledger mt-2">
          {upcoming.map((deadline) => (
            <li key={deadline.id} className="ledger-row gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="min-w-0 font-bold wrap-break-word">{deadline.title}</p>
                <DueFlag
                  label={relativeDue(deadline.dueDate, today, language)}
                  urgent={daysBetween(today, deadline.dueDate) <= 2}
                />
              </div>
              <CellRow
                size={9}
                cells={[
                  { state: "done", count: minutesToCells(deadline.completedMinutes) },
                  { state: "empty", count: minutesToCells(remainingMinutes(deadline)) },
                ]}
              />
              <p className="text-xs text-muted-foreground tabular-nums">
                {content.deadlines.progress(
                  formatHours(deadline.completedMinutes, language),
                  formatHours(deadline.estimatedMinutes, language),
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
      <Link href={routes.deadlines} className={`${linkClass} mt-1`}>
        {content.upcoming.all}
      </Link>
    </section>
  );
}
