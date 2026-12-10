"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { PiCheckBold } from "react-icons/pi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionQuery, motionStagger } from "@/lib/motion";
import type { Language } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { adjustProgress } from "../actions";
import { formatDate, formatHours, plannerContent, relativeDue } from "../content";
import { daysBetween } from "../domain/dates";
import { remainingMinutes } from "../domain/schedule";
import type { PlannerSnapshot } from "../server/queries";
import { AddDeadlineButton } from "./DeadlineComposer";
import { CellRow, DueFlag, EmptyNote, minutesToCells } from "./primitives";

const urgentWithinDays = 2;

/**
 * Focal point of the app: what to work on today. Cells fill in one by one
 * when the sheet appears, the same gesture as the landing planner, so the
 * plan reads as time being set aside.
 */
export default function TodayPlan({
  snapshot,
  language,
}: {
  snapshot: PlannerSnapshot;
  language: Language;
}) {
  const content = plannerContent[language];
  const rootRef = useRef<HTMLElement>(null);
  const { schedule, deadlines, today } = snapshot;
  const todayPlan = schedule.days[0];
  const byId = new Map(deadlines.map((deadline) => [deadline.id, deadline]));
  const items = (todayPlan?.allocations ?? [])
    .map((allocation) => ({ allocation, deadline: byId.get(allocation.deadlineId) }))
    .filter((item) => item.deadline !== undefined);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from("[data-cell]", {
          scale: 0,
          duration: motionDuration.settle,
          ease: motionEase.drop,
          stagger: motionStagger.tight,
        });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      className="paper-sheet"
      data-focus
      aria-labelledby="today-plan-title"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="today-plan-title" className="sheet-title">
          {content.today.title}
        </h2>
        <span className="text-sm font-bold">{formatDate(today, language, "long")}</span>
      </div>
      <p className="sheet-intro">{content.today.intro}</p>

      <div className="mt-4">
        {items.length > 0 ? (
          <ul className="ledger">
            {items.map(({ allocation, deadline }) => (
              <TodayRow
                // Remount when progress changes so the stamp resets.
                key={`${allocation.deadlineId}-${deadline!.completedMinutes}`}
                deadlineId={allocation.deadlineId}
                title={deadline!.title}
                minutes={allocation.minutes}
                remaining={remainingMinutes(deadline!)}
                dueLabel={relativeDue(deadline!.dueDate, today, language)}
                urgent={daysBetween(today, deadline!.dueDate) <= urgentWithinDays}
                language={language}
              />
            ))}
          </ul>
        ) : (
          <TodayEmpty snapshot={snapshot} language={language} />
        )}
      </div>
    </section>
  );
}

function TodayRow({
  deadlineId,
  title,
  minutes,
  remaining,
  dueLabel,
  urgent,
  language,
}: {
  deadlineId: string;
  title: string;
  minutes: number;
  remaining: number;
  dueLabel: string;
  urgent: boolean;
  language: Language;
}) {
  const content = plannerContent[language];
  const [pending, startTransition] = useTransition();
  const [stamped, setStamped] = useState(false);

  function markDone() {
    setStamped(true);
    startTransition(async () => {
      const result = await adjustProgress({ deadlineId, deltaMinutes: minutes });
      if (!result.ok) {
        setStamped(false);
        toast.error(content.errors[result.code] ?? content.errors.save_failed);
        return;
      }
      const message = result.data?.finished
        ? content.today.finished(title)
        : content.today.markedDone(title);
      toast.success(message, {
        action: {
          label: content.today.undo,
          onClick: async () => {
            const undo = await adjustProgress({ deadlineId, deltaMinutes: -minutes });
            if (!undo.ok) toast.error(content.errors[undo.code] ?? content.errors.save_failed);
          },
        },
      });
    });
  }

  const hoursToday = formatHours(minutes, language);
  return (
    <li className="ledger-row sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold wrap-break-word">{title}</p>
          <DueFlag label={`${content.today.due} ${dueLabel}`} urgent={urgent} />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <CellRow
            size={16}
            cells={[{ state: stamped ? "done" : "planned", count: minutesToCells(minutes) }]}
          />
          <span className="text-sm font-semibold tabular-nums">
            {hoursToday}
            <span className="font-normal text-muted-foreground">
              {" "}
              / {formatHours(remaining, language)}
            </span>
          </span>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        className="h-11 justify-self-start"
        disabled={pending || stamped}
        onClick={markDone}
        aria-label={`${content.today.markDone}: ${title}, ${hoursToday}`}
      >
        <PiCheckBold aria-hidden />
        {pending ? content.today.marking : content.today.markDone}
      </Button>
    </li>
  );
}

function TodayEmpty({ snapshot, language }: { snapshot: PlannerSnapshot; language: Language }) {
  const content = plannerContent[language].today;
  const { deadlines, schedule } = snapshot;
  const hasActive = deadlines.some((deadline) => remainingMinutes(deadline) > 0);

  if (deadlines.length === 0) {
    return (
      <EmptyNote title={content.emptyNoDeadlines.title} body={content.emptyNoDeadlines.body}>
        <AddDeadlineButton label={content.emptyNoDeadlines.action} />
      </EmptyNote>
    );
  }

  const capacityMissing = schedule.unallocated.some((item) => item.reason === "capacity_missing");
  if (hasActive && capacityMissing) {
    return (
      <EmptyNote title={content.emptyNoCapacity.title} body={content.emptyNoCapacity.body}>
        <Button asChild size="lg" className="h-11">
          <Link href={routes.settings}>{content.emptyNoCapacity.action}</Link>
        </Button>
      </EmptyNote>
    );
  }

  const nextDay = schedule.days.slice(1).find((day) => day.allocations.length > 0);
  if (hasActive && !schedule.days[0]?.isWorkDay && nextDay) {
    return (
      <EmptyNote
        title={content.emptyRestDay.title}
        body={content.emptyRestDay.body(formatDate(nextDay.date, language, "long"))}
      />
    );
  }

  return <EmptyNote title={content.emptyAllPlanned.title} body={content.emptyAllPlanned.body} />;
}
