"use client";

import { useId, useRef, useState, useTransition } from "react";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { gsap, useGSAP } from "@/lib/gsap";
import { entranceDistance, motionDuration, motionEase, motionQuery, motionStagger } from "@/lib/motion";
import { useLanguage, type Language } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { saveWeekCapacity } from "../actions";
import { formatDayMonth, formatHours, plannerContent } from "../content";
import { addDays, datesBetween, isoWeekday, type IsoDate } from "../domain/dates";
import type { ScheduleDay, WeekSummary } from "../domain/schedule";
import { capacityLimits } from "../domain/validation";
import type { Difficulty } from "../domain/tasks";
import type { PlannerSnapshot } from "../server/queries";
import { scheduleViewContent } from "../task-content";
import { DifficultyMeter } from "./TaskMarks";
import { DemoTape } from "./PlanSide";
import { CellRow, PageHeading, StatusChip, minutesToCells } from "./primitives";

export default function ScheduleView({ snapshot }: { snapshot: PlannerSnapshot }) {
  const language = useLanguage();
  const content = plannerContent[language];
  const { schedule } = snapshot;
  const [weekIndex, setWeekIndex] = useState(0);
  const [layout, setLayout] = useState<"calendar" | "list">("calendar");
  const views = scheduleViewContent[language];
  const direction = useRef(1);
  const boardRef = useRef<HTMLDivElement>(null);
  const week = schedule.weeks[Math.min(weekIndex, schedule.weeks.length - 1)];

  // Days slide in from the side time is moving toward.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from("[data-day]", {
          x: direction.current * entranceDistance.near,
          autoAlpha: 0,
          duration: motionDuration.settle,
          ease: motionEase.settle,
          stagger: motionStagger.tight,
        });
      });
      return () => media.revert();
    },
    { scope: boardRef, dependencies: [weekIndex, layout], revertOnUpdate: true },
  );

  function goTo(next: number) {
    direction.current = next > weekIndex ? 1 : -1;
    setWeekIndex(next);
  }

  const dayByDate = new Map(schedule.days.map((day) => [day.date, day]));
  const titleOf = new Map(snapshot.deadlines.map((deadline) => [deadline.id, deadline.title]));
  const difficultyOf = new Map(snapshot.deadlines.map((deadline) => [deadline.id, deadline.difficulty]));
  const weekDates = datesBetween(week.weekStart, addDays(week.weekStart, 7));
  const range = content.schedule.weekRange(
    formatDayMonth(week.weekStart, language),
    formatDayMonth(addDays(week.weekStart, 6), language),
  );

  return (
    <div className="app-page">
      {snapshot.account.isDemo && <DemoTape language={language} />}
      <PageHeading lead={content.schedule.title} emphasis={content.schedule.emphasis} intro={content.schedule.intro} />

      <section className="paper-sheet" data-focus aria-labelledby="schedule-week-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label={content.schedule.previous}
              disabled={weekIndex === 0}
              onClick={() => goTo(weekIndex - 1)}
            >
              <PiCaretLeftBold aria-hidden className="size-5" />
            </Button>
            <h2 id="schedule-week-title" className="sheet-title min-w-0" aria-live="polite">
              {weekIndex === 0 ? content.weeks.thisWeek : range}
              {weekIndex === 0 && (
                <span className="ml-2 font-sans text-sm font-semibold tracking-normal text-muted-foreground">
                  {range}
                </span>
              )}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label={content.schedule.next}
              disabled={weekIndex >= schedule.weeks.length - 1}
              onClick={() => goTo(weekIndex + 1)}
            >
              <PiCaretRightBold aria-hidden className="size-5" />
            </Button>
          </div>
          <span className="flex items-center gap-2">
            {week.score !== null && (
              <span className="text-sm">
                {views.score} <span className="font-extrabold tabular-nums">{week.score}</span>
              </span>
            )}
            <StatusChip
              status={week.status}
              label={week.status ? content.status[week.status] : content.noCapacityStatus}
            />
          </span>
        </div>
        {week.status && <p className="mt-1 text-sm text-muted-foreground">{content.statusHint[week.status]}</p>}

        <CapacityEditor
          key={`${week.weekStart}-${week.capacityMinutes}`}
          week={week}
          isCustom={snapshot.weeklyOverrides[week.weekStart] !== undefined}
          language={language}
        />

        <div role="group" aria-label={views.label} className="mt-5 flex gap-1.5">
          {(["calendar", "list"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={layout === option}
              onClick={() => setLayout(option)}
              className={cn(
                "min-h-11 rounded-sm border-2 px-4 text-sm font-bold",
                layout === option
                  ? "border-foreground bg-foreground text-background"
                  : "border-transparent hover:border-foreground",
              )}
            >
              {views[option]}
            </button>
          ))}
        </div>

        {layout === "calendar" ? (
          <div ref={boardRef} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7">
            {weekDates.map((date) => (
              <DayColumn
                key={date}
                date={date}
                day={dayByDate.get(date)}
                isWorkDay={snapshot.profile.workDays.includes(isoWeekday(date))}
                isToday={date === snapshot.today}
                titleOf={titleOf}
                language={language}
              />
            ))}
          </div>
        ) : (
          <div ref={boardRef} className="mt-4">
            <ScheduleList
              days={weekDates.map((date) => dayByDate.get(date)).filter((day): day is ScheduleDay => Boolean(day))}
              today={snapshot.today}
              titleOf={titleOf}
              difficultyOf={difficultyOf}
              language={language}
              emptyLabel={views.emptyWeek}
            />
          </div>
        )}
      </section>
    </div>
  );
}

function DayColumn({
  date,
  day,
  isWorkDay,
  isToday,
  titleOf,
  language,
}: {
  date: IsoDate;
  day: ScheduleDay | undefined;
  isWorkDay: boolean;
  isToday: boolean;
  titleOf: Map<string, string>;
  language: Language;
}) {
  const content = plannerContent[language];
  const weekday = content.weekdayShort[isoWeekday(date) - 1];
  const free = day ? day.capacityMinutes - day.scheduledMinutes : 0;

  return (
    <article
      data-day
      className="grid min-w-0 content-start gap-2 rounded-md border-2 border-foreground bg-surface p-3 data-[today]:shadow-[3px_3px_0_var(--foreground)] data-[muted]:border-dashed data-[muted]:border-input data-[muted]:bg-transparent"
      data-today={isToday ? "" : undefined}
      data-muted={!day || !isWorkDay ? "" : undefined}
      aria-label={`${content.weekdayLong[isoWeekday(date) - 1]} ${formatDayMonth(date, language)}`}
    >
      <header className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-extrabold">
          {weekday} {formatDayMonth(date, language)}
        </span>
        {isToday && (
          <span className="rounded-[3px] border-[1.5px] border-(--midnight-mirage) bg-accent px-1.5 text-[0.7rem] font-extrabold text-(--midnight-mirage)">
            {content.nav.today}
          </span>
        )}
      </header>

      {!day ? (
        <p className="text-xs text-muted-foreground">{content.schedule.past}</p>
      ) : !isWorkDay ? (
        <p className="text-xs text-muted-foreground">{content.schedule.restDay}</p>
      ) : (
        <>
          {day.allocations.length === 0 ? (
            <p className="text-xs text-muted-foreground">{content.schedule.nothingPlanned}</p>
          ) : (
            <ul className="grid gap-2">
              {day.allocations.map((allocation) => (
                <li key={allocation.deadlineId} className="grid gap-1">
                  <span className="text-xs leading-snug font-bold wrap-break-word">
                    {titleOf.get(allocation.deadlineId)}
                  </span>
                  <span className="flex flex-wrap items-center gap-2">
                    <CellRow size={10} cells={[{ state: "planned", count: minutesToCells(allocation.minutes) }]} />
                    <span className="text-xs tabular-nums">{formatHours(allocation.minutes, language)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {free > 0 && (
            <span className="flex flex-wrap items-center gap-2 border-t-[1.5px] border-dashed border-input pt-2">
              <CellRow size={10} cells={[{ state: "empty", count: minutesToCells(free) }]} />
              <span className="text-xs text-muted-foreground tabular-nums">
                {content.schedule.freeLeft(formatHours(free, language))}
              </span>
            </span>
          )}
        </>
      )}
    </article>
  );
}

/**
 * The same week as a reading list: only days with work, each task on its own
 * line with its hours and difficulty. Easier on a phone than seven columns.
 */
function ScheduleList({
  days,
  today,
  titleOf,
  difficultyOf,
  language,
  emptyLabel,
}: {
  days: ScheduleDay[];
  today: IsoDate;
  titleOf: Map<string, string>;
  difficultyOf: Map<string, Difficulty>;
  language: Language;
  emptyLabel: string;
}) {
  const content = plannerContent[language];
  const busyDays = days.filter((day) => day.allocations.length > 0);
  if (busyDays.length === 0) {
    return <p className="rounded-sm border-2 border-dashed border-input p-4 text-sm text-muted-foreground">{emptyLabel}</p>;
  }

  return (
    <ol className="grid gap-4">
      {busyDays.map((day) => (
        <li key={day.date} data-day className="grid gap-2">
          <h3 className="flex items-baseline gap-2 text-sm font-extrabold">
            {content.weekdayLong[isoWeekday(day.date) - 1]} {formatDayMonth(day.date, language)}
            {day.date === today && (
              <span className="rounded-[3px] border-[1.5px] border-(--midnight-mirage) bg-accent px-1.5 text-[0.7rem] font-extrabold text-(--midnight-mirage)">
                {content.nav.today}
              </span>
            )}
            <span className="ml-auto text-xs font-semibold text-muted-foreground tabular-nums">
              {formatHours(day.scheduledMinutes, language)} / {formatHours(day.capacityMinutes, language)}
            </span>
          </h3>
          <ul className="ledger rounded-md border-2 border-foreground bg-surface px-3">
            {day.allocations.map((allocation) => (
              <li key={allocation.deadlineId} className="ledger-row sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <span className="grid min-w-0 gap-1">
                  <span className="font-bold wrap-break-word">{titleOf.get(allocation.deadlineId)}</span>
                  <DifficultyMeter value={difficultyOf.get(allocation.deadlineId) ?? 3} />
                </span>
                <span className="flex items-center gap-2">
                  <CellRow size={10} cells={[{ state: "planned", count: minutesToCells(allocation.minutes) }]} />
                  <span className="text-sm font-semibold tabular-nums">{formatHours(allocation.minutes, language)}</span>
                </span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

/** Lets one week have different free time, e.g. an exam week. */
function CapacityEditor({
  week,
  isCustom,
  language,
}: {
  week: WeekSummary;
  isCustom: boolean;
  language: Language;
}) {
  const content = plannerContent[language];
  const id = useId();
  const [editing, setEditing] = useState(false);
  const [hours, setHours] = useState(week.capacityMinutes ? String(week.capacityMinutes / 60) : "");
  const [pending, startTransition] = useTransition();

  function save(value: number | null) {
    startTransition(async () => {
      const result = await saveWeekCapacity({ weekStart: week.weekStart, hours: value });
      if (result.ok) {
        toast.success(content.schedule.capacitySaved);
        setEditing(false);
      } else {
        toast.error(content.errors[result.code] ?? content.errors.save_failed);
      }
    });
  }

  const parsedHours = Number(hours);
  const valid =
    hours !== "" && parsedHours >= capacityLimits.minHours && parsedHours <= capacityLimits.maxHours;

  return (
    <div className="mt-4 flex flex-wrap items-end gap-3 rounded-md border-2 border-dashed border-input p-3">
      {editing ? (
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (valid) save(parsedHours);
          }}
        >
          <div className="grid gap-1.5">
            <label htmlFor={`${id}-hours`} className="text-sm font-bold">
              {content.schedule.capacityLabel}
            </label>
            <Input
              id={`${id}-hours`}
              type="number"
              inputMode="decimal"
              min={capacityLimits.minHours}
              max={capacityLimits.maxHours}
              step={0.5}
              value={hours}
              aria-invalid={hours !== "" && !valid ? true : undefined}
              className="w-32"
              onChange={(event) => setHours(event.target.value)}
              autoFocus
            />
          </div>
          <Button type="submit" className="h-11" disabled={pending || !valid}>
            {content.schedule.saveCapacity}
          </Button>
          <Button type="button" variant="ghost" className="h-11" onClick={() => setEditing(false)}>
            {content.form.cancel}
          </Button>
        </form>
      ) : (
        <>
          <p className="text-sm">
            <span className="font-bold">{content.schedule.capacityLabel}: </span>
            {week.capacityMinutes ? formatHours(week.capacityMinutes, language) : content.weeks.noCapacity}
            {week.capacityMinutes !== null && (
              <span className="text-muted-foreground">
                {" "}
                ({isCustom ? content.schedule.capacityCustom : content.schedule.capacityDefault})
              </span>
            )}
          </p>
          <div className="flex flex-wrap gap-2 sm:ml-auto">
            <Button type="button" variant="outline" className="h-11" onClick={() => setEditing(true)}>
              {content.schedule.editCapacity}
            </Button>
            {isCustom && (
              <Button type="button" variant="ghost" className="h-11" disabled={pending} onClick={() => save(null)}>
                {content.schedule.resetCapacity}
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
