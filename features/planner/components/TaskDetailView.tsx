"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ComponentProps } from "react";
import {
  PiArrowCounterClockwiseBold,
  PiArrowLeftBold,
  PiArrowsInBold,
  PiArrowsOutBold,
  PiCheckBold,
  PiPencilSimpleBold,
  PiPlayBold,
  PiTrashBold,
} from "react-icons/pi";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { toolsContent } from "@/features/assistant/tools-content";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionQuery } from "@/lib/motion";
import { useLanguage, type Language } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { formatDate, formatDayMonth, formatHours, plannerContent, relativeDue } from "../content";
import { daysBetween } from "../domain/dates";
import { nextStep } from "../domain/roadmap";
import { slotMinutes } from "../domain/schedule";
import { isFinished } from "../domain/tasks";
import { progressContent } from "../progress-content";
import type { PlannerSnapshot } from "../server/queries";
import type { StoredDeadline } from "../server/repository";
import { taskContent } from "../task-content";
import DeadlineForm from "./DeadlineForm";
import FocusSession from "./FocusSession";
import { DemoTape } from "./PlanSide";
import { RoadmapPanel } from "./Roadmap";
import { DifficultyMeter, PriorityTag } from "./TaskMarks";
import { CellRow, DueFlag, EmptyNote, minutesToCells } from "./primitives";
import { useMoveTask, useRemoveTask } from "./useTaskActions";

/** Longest single sitting offered on the focus page: four hours. */
const maxSittingMinutes = 240;

/**
 * One task, everything needed to work on it in one place: the timer, the
 * next roadmap step, the days it is planned on and what was done so far.
 * The timer can go full screen to hide the rest of the app.
 */
export default function TaskDetailView({ snapshot, taskId }: { snapshot: PlannerSnapshot; taskId: string }) {
  const language = useLanguage();
  const content = progressContent[language].detail;
  const task = snapshot.deadlines.find((item) => item.id === taskId);

  if (!task) {
    return (
      <div className="app-page">
        <BackLink label={content.back} />
        <EmptyNote title={content.notFound.title} body={content.notFound.body} />
      </div>
    );
  }

  return <TaskDetail key={task.id} snapshot={snapshot} task={task} language={language} />;
}

function BackLink({ label }: { label: string }) {
  return (
    <Link
      href={routes.deadlines}
      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-extrabold underline-offset-4 hover:underline"
    >
      <PiArrowLeftBold aria-hidden />
      {label}
    </Link>
  );
}

function TaskDetail({ snapshot, task, language }: { snapshot: PlannerSnapshot; task: StoredDeadline; language: Language }) {
  const content = progressContent[language].detail;
  const planner = plannerContent[language];
  const tasks = taskContent[language];
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const { move, pending: moving } = useMoveTask(task, language);
  const { remove, pending: removing } = useRemoveTask(task, language, () => router.push(routes.deadlines));
  const pending = moving || removing;
  const finished = isFinished(task);
  const remaining = Math.max(0, task.estimatedMinutes - task.completedMinutes);
  const steps = snapshot.steps[task.id] ?? [];
  const column = finished ? "done" : task.status;

  const planDays = snapshot.schedule.days.flatMap((day) =>
    day.allocations
      .filter((allocation) => allocation.deadlineId === task.id)
      .map((allocation) => ({ date: day.date, minutes: allocation.minutes })),
  );
  const plannedToday = planDays.find((day) => day.date === snapshot.today)?.minutes ?? 0;
  const history = snapshot.progress
    .filter((entry) => entry.deadlineId === task.id)
    .slice(-12)
    .reverse();

  return (
    <div className="app-page">
      {snapshot.account.isDemo && <DemoTape language={language} />}
      <BackLink label={content.back} />

      <header className="grid gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="status-chip" data-status={column === "done" ? "comfortable" : undefined}>
            {tasks.columns[column].title}
          </span>
          {!finished && (
            <DueFlag
              label={relativeDue(task.dueDate, snapshot.today, language)}
              urgent={daysBetween(snapshot.today, task.dueDate) <= 2}
            />
          )}
          <span className="text-sm text-muted-foreground">{formatDate(task.dueDate, language, "long")}</span>
        </div>
        <h1 className="app-heading wrap-break-word">{task.title}</h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {!finished && <PriorityTag task={task} today={snapshot.today} />}
          <DifficultyMeter value={task.difficulty} />
          <span className="inline-flex items-center gap-1.5">
            <CellRow
              size={8}
              cells={[
                { state: "done", count: minutesToCells(task.completedMinutes) },
                { state: "empty", count: finished ? 0 : minutesToCells(remaining) },
              ]}
            />
            <span className="text-xs font-semibold tabular-nums">
              {planner.deadlines.progress(
                formatHours(task.completedMinutes, language),
                formatHours(task.estimatedMinutes, language),
              )}
            </span>
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {task.status === "todo" && !finished && (
            <Button type="button" variant="outline" size="sm" className="h-11" disabled={pending} onClick={() => move("doing")}>
              <PiPlayBold aria-hidden />
              {tasks.move.toDoing}
            </Button>
          )}
          {finished ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-11"
              disabled={pending}
              onClick={() => move(task.completedMinutes > 0 ? "doing" : "todo")}
            >
              <PiArrowCounterClockwiseBold aria-hidden />
              {tasks.move.reopen}
            </Button>
          ) : (
            <Button type="button" variant="outline" size="sm" className="h-11" disabled={pending} onClick={() => move("done")}>
              <PiCheckBold aria-hidden />
              {tasks.move.toDone}
            </Button>
          )}
          <Button type="button" variant="ghost" size="sm" className="h-11" disabled={pending} onClick={() => setEditing(true)}>
            <PiPencilSimpleBold aria-hidden />
            {content.edit}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label={planner.deadlines.remove(task.title)}
            disabled={pending}
            onClick={remove}
          >
            <PiTrashBold aria-hidden className="size-5" />
          </Button>
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="grid gap-6">
          <FocusRoom
            task={task}
            remaining={remaining}
            plannedToday={plannedToday}
            nextStepTitle={nextStep(steps)?.title ?? null}
            focusMinutes={snapshot.profile.focusMinutes}
            breakMinutes={snapshot.profile.breakMinutes}
            language={language}
          />
          <section className="paper-plain" aria-labelledby="task-roadmap-title">
            <h2 id="task-roadmap-title" className="sheet-title mb-3">
              {toolsContent[language].roadmap.title}
            </h2>
            <RoadmapPanel task={task} steps={steps} language={language} />
          </section>
        </div>

        <div className="grid gap-6">
          <section className="paper-plain" aria-labelledby="task-notes-title">
            <h2 id="task-notes-title" className="sheet-title">
              {content.notesTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed whitespace-pre-line wrap-break-word">
              {task.description || <span className="text-muted-foreground">{content.notesEmpty}</span>}
            </p>
          </section>

          {!finished && (
            <section className="paper-plain" aria-labelledby="task-plan-title">
              <h2 id="task-plan-title" className="sheet-title">
                {content.planTitle}
              </h2>
              <p className="sheet-intro">{content.planIntro}</p>
              {planDays.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">{content.planEmpty}</p>
              ) : (
                <ul className={cn(planListClass, "mt-3")}>
                  {planDays.map((day) => (
                    <li key={day.date} className={cn(planRowClass, day.date === snapshot.today && "font-extrabold")}>
                      <span>
                        {formatDate(day.date, language)}
                        {day.date === snapshot.today && ` · ${content.today}`}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <CellRow size={8} cells={[{ state: "planned", count: minutesToCells(day.minutes) }]} />
                        <span className="tabular-nums">{formatHours(day.minutes, language)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section className="paper-plain" aria-labelledby="task-history-title">
            <h2 id="task-history-title" className="sheet-title">
              {content.historyTitle}
            </h2>
            {history.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">{content.historyEmpty}</p>
            ) : (
              <ul className={cn(planListClass, "mt-3")}>
                {history.map((entry, index) => (
                  <li key={`${entry.loggedOn}-${index}`} className={planRowClass}>
                    <span>{formatDayMonth(entry.loggedOn, language)}</span>
                    <span className="text-muted-foreground">
                      {entry.minutes > 0
                        ? content.historyEntry(formatHours(entry.minutes, language), entry.source)
                        : content.undone(formatHours(-entry.minutes, language))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <Sheet open={editing} onOpenChange={setEditing}>
        <SheetContent closeLabel={planner.form.close} className="overflow-y-auto">
          <SheetHeader className="pr-14">
            <SheetTitle className="sheet-title">{planner.form.editTitle}</SheetTitle>
            <SheetDescription>{task.title}</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-8">
            {editing && (
              <DeadlineForm
                key={`${task.id}-${task.version}`}
                today={snapshot.today}
                deadline={task}
                onSaved={() => setEditing(false)}
                onCancel={() => setEditing(false)}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

/** A desk lamp, drawn in when the room opens: the "time to focus" sign. */
const planListClass = "grid gap-1";
const planRowClass =
  "flex items-center justify-between gap-3 border-t-[1.5px] border-dashed border-foreground/30 py-1.5 text-sm first:border-t-0";

function LampDoodle(props: ComponentProps<"svg">) {
  return (
    <svg {...props} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path data-draw d="M14 58h30" />
      <path data-draw d="M22 58l8-22 14-8" />
      <path data-draw d="M40 18l14-4 4 14-14 4Z" fill="var(--secondary)" />
      <path data-draw className="lamp-ray" d="M50 36l3 6M44 38l1 7M56 32l6 3" />
    </svg>
  );
}

function FocusRoom({
  task,
  remaining,
  plannedToday,
  nextStepTitle,
  focusMinutes,
  breakMinutes,
  language,
}: {
  task: StoredDeadline;
  remaining: number;
  plannedToday: number;
  nextStepTitle: string | null;
  focusMinutes: number;
  breakMinutes: number;
  language: Language;
}) {
  const content = progressContent[language].detail;
  const id = useId();
  const roomRef = useRef<HTMLElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [running, setRunning] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);
  const finished = isFinished(task);

  const options = Array.from(
    { length: Math.max(0, Math.min(remaining, maxSittingMinutes) / slotMinutes) },
    (_, index) => (index + 1) * slotMinutes,
  );
  const suggested = plannedToday > 0 ? Math.min(plannedToday, options.at(-1) ?? slotMinutes) : Math.min(60, options.at(-1) ?? slotMinutes);
  const [minutes, setMinutes] = useState(suggested);

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === roomRef.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from("[data-room-doodle] [data-draw]", {
          drawSVG: "0%",
          duration: motionDuration.shift,
          ease: motionEase.settle,
          stagger: 0.12,
        });
        gsap.to(".lamp-ray", { autoAlpha: 0.25, duration: 1.2, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1 });
      });
      return () => media.revert();
    },
    { scope: roomRef },
  );

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void roomRef.current?.requestFullscreen?.();
  }

  return (
    <section
      ref={roomRef}
      data-focus
      aria-labelledby={`${id}-title`}
      // In full screen the room fills the display and centres the timer.
      className="paper-sheet relative grid gap-5 overflow-hidden [&:fullscreen]:content-center [&:fullscreen]:justify-items-center [&:fullscreen]:overflow-y-auto [&:fullscreen]:rounded-none [&:fullscreen]:border-0 [&:fullscreen]:bg-paper [&:fullscreen]:p-[clamp(1.5rem,6vw,4rem)] [&:fullscreen]:shadow-none [&:fullscreen_.focus-clock]:text-[clamp(4rem,16vw,9rem)] [&:fullscreen>*]:w-[min(100%,40rem)]"
    >
      <LampDoodle data-room-doodle className="pointer-events-none absolute top-3 right-3 w-14" />
      <div className="grid gap-1 pr-16">
        <h2 id={`${id}-title`} className="sheet-title">
          {content.focusTitle}
        </h2>
        {fullscreen && (
          <p className="font-heading text-[clamp(1.3rem,3vw,1.75rem)] leading-[1.1] tracking-[-0.03em] wrap-break-word">
            {task.title}
          </p>
        )}
        <p className="sheet-intro">{finished ? content.finished : content.focusIntro}</p>
      </div>

      {!finished && !running && (
        <div className="grid gap-4">
          <p className="text-sm font-semibold">
            {plannedToday > 0 ? content.todayPlan(formatHours(plannedToday, language)) : content.noPlanToday}
          </p>
          <fieldset className="grid gap-2">
            <legend className="mb-1 text-sm font-bold">{content.durationLabel}</legend>
            <div className="flex flex-wrap gap-1.5">
              {options.map((value) => (
                <label
                  key={value}
                  className={cn(
                    "inline-grid min-h-11 min-w-15 cursor-pointer place-items-center rounded-sm border-2 border-input bg-surface px-3 text-sm font-extrabold hover:border-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                    minutes === value
                      ? "border-foreground bg-foreground text-background"
                      : value === plannedToday && "border-dashed border-foreground",
                  )}
                >
                  <input
                    type="radio"
                    name={`${id}-minutes`}
                    value={value}
                    checked={minutes === value}
                    onChange={() => setMinutes(value)}
                    className="sr-only"
                  />
                  {formatHours(value, language)}
                </label>
              ))}
            </div>
          </fieldset>
          <p className="text-xs text-muted-foreground">{content.remaining(formatHours(remaining, language))}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="lg" className="h-11" onClick={() => setRunning(true)}>
              <PiPlayBold aria-hidden />
              {content.start}
            </Button>
            <FullscreenButton fullscreen={fullscreen} onClick={toggleFullscreen} language={language} />
          </div>
        </div>
      )}

      {!finished && running && (
        <div className="grid gap-3">
          <FocusSession
            key={sessionKey}
            deadlineId={task.id}
            title={task.title}
            minutes={minutes}
            focusMinutes={focusMinutes}
            breakMinutes={breakMinutes}
            nextStep={nextStepTitle}
            language={language}
            onClose={() => {
              setRunning(false);
              setSessionKey((key) => key + 1);
            }}
          />
          <div>
            <FullscreenButton fullscreen={fullscreen} onClick={toggleFullscreen} language={language} />
          </div>
        </div>
      )}
    </section>
  );
}

function FullscreenButton({
  fullscreen,
  onClick,
  language,
}: {
  fullscreen: boolean;
  onClick: () => void;
  language: Language;
}) {
  const content = progressContent[language].detail;
  return (
    <Button type="button" variant="outline" size="lg" className="h-11" onClick={onClick} aria-pressed={fullscreen}>
      {fullscreen ? <PiArrowsInBold aria-hidden /> : <PiArrowsOutBold aria-hidden />}
      {fullscreen ? content.exitFullscreen : content.fullscreen}
    </Button>
  );
}
