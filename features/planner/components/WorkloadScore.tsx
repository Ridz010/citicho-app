"use client";

import Link from "next/link";
import { PiCheckBold } from "react-icons/pi";
import type { Language } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { scoreStatus } from "../domain/tasks";
import type { PlannerSnapshot } from "../server/queries";
import { plannerContent } from "../content";
import { helpContent } from "../help-content";
import { taskContent } from "../task-content";
import { AddDeadlineButton } from "./DeadlineComposer";
import HelpTip from "./HelpTip";
import { StatusChip } from "./primitives";

const rulerSteps = 10;

/**
 * Ten ticks of 10 points. Ticks fill in the status colour; a score above
 * 100 turns every tick to overload, because the free time is already gone.
 */
function ScoreRuler({ score }: { score: number }) {
  const status = scoreStatus(score);
  const filled = Math.min(rulerSteps, Math.ceil(score / 10));
  return (
    <span className="score-ruler" aria-hidden>
      {Array.from({ length: rulerSteps }, (_, index) => (
        <span key={index} data-on={index < filled ? status : undefined} />
      ))}
    </span>
  );
}

export function WorkloadScoreCard({
  snapshot,
  language,
}: {
  snapshot: PlannerSnapshot;
  language: Language;
}) {
  const content = taskContent[language];
  const planner = plannerContent[language];
  const today = snapshot.schedule.days[0];
  const week = snapshot.schedule.weeks[0];
  const todayScore = today?.score ?? null;
  const weekScore = week?.score ?? null;

  return (
    <section className="paper-plain" aria-labelledby="workload-score-title">
      <div className="flex items-center gap-2">
        <h2 id="workload-score-title" className="sheet-title">
          {content.score.label}
        </h2>
        <HelpTip topic="score" />
      </div>
      {weekScore === null ? (
        <p className="sheet-intro">{content.score.none}</p>
      ) : (
        <div className="mt-3 grid gap-4">
          <div className="grid gap-2">
            <div className="flex items-end justify-between gap-3">
              <p>
                <span className="score-figure">{weekScore}</span>
                <span className="ml-1.5 text-sm font-semibold text-muted-foreground">
                  {content.score.outOf}
                </span>
              </p>
              <StatusChip status={scoreStatus(weekScore)} label={planner.status[scoreStatus(weekScore)]} />
            </div>
            <ScoreRuler score={weekScore} />
            <p className="text-sm font-semibold">{content.score.week}</p>
            <p className="text-sm leading-relaxed">{content.score.meaning[scoreStatus(weekScore)]}</p>
          </div>
          {todayScore !== null && (
            <div className="grid gap-1.5 border-t-2 border-dashed border-input pt-3 text-sm">
              <p className="flex items-center justify-between gap-3">
                <span className="font-semibold">
                  {content.score.today}{" "}
                  <span className="font-extrabold tabular-nums">{todayScore}</span>
                </span>
                <StatusChip status={scoreStatus(todayScore)} label={planner.status[scoreStatus(todayScore)]} />
              </p>
              {scoreStatus(todayScore) !== "comfortable" && (
                <p className="leading-relaxed">{content.score.meaning[scoreStatus(todayScore)]}</p>
              )}
            </div>
          )}
          <p className="text-xs leading-relaxed text-muted-foreground">{content.score.explain}</p>
        </div>
      )}
    </section>
  );
}

/**
 * Shown until the three things that make the planner useful have happened.
 * Each step says whether it is done, so a newcomer sees where they are.
 */
export function GettingStarted({
  snapshot,
  language,
}: {
  snapshot: PlannerSnapshot;
  language: Language;
}) {
  const content = taskContent[language].start;
  const help = helpContent[language];
  const steps = [
    { key: "capacity", text: content.steps.capacity, done: snapshot.profile.weeklyCapacityMinutes !== null },
    { key: "task", text: content.steps.task, done: snapshot.deadlines.length > 0 },
    {
      key: "work",
      text: content.steps.work,
      done: snapshot.deadlines.some((task) => task.completedMinutes > 0),
    },
  ];
  if (steps.every((step) => step.done)) return null;
  const next = steps.find((step) => !step.done)!;

  return (
    <section className="paper-sheet" data-focus aria-labelledby="getting-started-title">
      <h2 id="getting-started-title" className="sheet-title">
        {content.title}
      </h2>
      <p className="sheet-intro">{content.intro}</p>
      <ol className="mt-4 grid gap-2.5">
        {steps.map((step, index) => (
          <li key={step.key} className="flex items-start gap-3 text-sm">
            <span
              aria-hidden
              className={`grid size-6 shrink-0 place-items-center rounded-[4px] border-2 border-foreground text-xs font-extrabold ${step.done ? "bg-(--comfortable) text-(--comfortable-foreground)" : ""}`}
            >
              {step.done ? <PiCheckBold /> : index + 1}
            </span>
            <span className="grid gap-0.5">
              <span className={step.done ? "text-muted-foreground line-through" : "font-semibold"}>
                {step.text}
                {step.done && <span className="sr-only"> ({content.stepDone})</span>}
              </span>
              {step.key === next.key && (
                <span className="text-xs text-muted-foreground">{help.next[step.key as keyof typeof help.next]}</span>
              )}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-4">
        {next.key === "capacity" && (
          <Link
            href={routes.settings}
            className="inline-flex min-h-11 items-center rounded-sm border-2 border-foreground bg-secondary px-4 text-sm font-bold text-secondary-foreground shadow-control hover:bg-secondary/80"
          >
            {content.capacityAction}
          </Link>
        )}
        {next.key === "task" && <AddDeadlineButton label={content.taskAction} />}
      </div>
      <Link href={routes.guide} className="mt-3 inline-flex min-h-11 items-center text-sm font-extrabold underline underline-offset-4">
        {help.guide}
      </Link>
    </section>
  );
}
