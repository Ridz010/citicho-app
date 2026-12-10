"use client";

import { useMemo, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Flip, gsap, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionStagger } from "@/lib/motion";
import type { HeroContent } from "../content/hero";
import {
  defaultDeadlineIndex,
  earliestDeadlineIndex,
  latestDeadlineIndex,
  planInstallments,
  plannerWeek,
  summarizePlan,
  taskHours,
  taskSlotIds,
} from "../model/installmentPlan";
import type { Language } from "@/lib/preferences";
import "./deadline-planner.css";

const introSplitDelaySeconds = 0.9;
const referenceFreeSlots = plannerWeek[0].freeSlots;
const flipTargetSelector = "[data-flip-id]";

function TaskSlot({ id, status }: { id: number; status?: string | null }) {
  return (
    <span
      className="planner-slot"
      data-flip-id={`slot-${id}`}
      data-status={status ?? "unplanned"}
    />
  );
}

export default function DeadlinePlanner({
  content,
  language,
}: {
  content: HeroContent["planner"];
  language: Language;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pendingLayout = useRef<Flip.FlipState | null>(null);
  const reducedMotion = useReducedMotion();
  const [deadlineIndex, setDeadlineIndex] = useState(defaultDeadlineIndex);
  const [introDone, setIntroDone] = useState(false);
  const isSplit = introDone || reducedMotion;

  const plan = useMemo(() => planInstallments(deadlineIndex), [deadlineIndex]);
  const summary = summarizePlan(plan);
  const hoursFormat = useMemo(
    () => new Intl.NumberFormat(language, { maximumFractionDigits: 1 }),
    [language],
  );
  const deadlineKey = plan[deadlineIndex].key;
  const summaryText = content.summarize({
    deadlineDay: content.dayLong[deadlineKey],
    dayNames: summary.dayKeys.map((key) => content.dayLong[key]),
    hoursPerDay: hoursFormat.format(summary.hoursPerDay),
    freeHoursPerDay: hoursFormat.format(summary.freeHoursPerDay),
    totalHours: hoursFormat.format(taskHours),
    status: content.status[summary.status],
  });

  function captureLayout() {
    if (reducedMotion || !rootRef.current) return;
    pendingLayout.current = Flip.getState(
      rootRef.current.querySelectorAll(flipTargetSelector),
    );
  }

  useGSAP(
    () => {
      const previousLayout = pendingLayout.current;
      if (!previousLayout || !rootRef.current) return;
      pendingLayout.current = null;
      Flip.from(previousLayout, {
        targets: rootRef.current.querySelectorAll(flipTargetSelector),
        duration: motionDuration.shift,
        ease: motionEase.shift,
        stagger: motionStagger.tight,
        absolute: true,
      });
    },
    { dependencies: [deadlineIndex, isSplit], scope: rootRef },
  );

  useGSAP(
    () => {
      if (reducedMotion) return;
      const introSplit = gsap.delayedCall(introSplitDelaySeconds, () => {
        captureLayout();
        setIntroDone(true);
      });
      return () => introSplit.kill();
    },
    { dependencies: [reducedMotion], scope: rootRef },
  );

  function moveDeadline(nextIndex: number) {
    if (nextIndex === deadlineIndex) return;
    captureLayout();
    setIntroDone(true);
    setDeadlineIndex(nextIndex);
  }

  return (
    <div ref={rootRef} className="deadline-planner">
      <div className="planner-head">
        <p>
          <strong>{content.taskName}</strong>
          <span> · {content.hoursShort(hoursFormat.format(taskHours))}</span>
        </p>
        <span className="planner-sample">{content.sampleLabel}</span>
      </div>

      <div className="planner-task" data-split={isSplit ? "" : undefined} aria-hidden>
        <span className="planner-task-cells">
          {taskSlotIds.map((id) => (
            <span key={id} className="planner-task-cell">
              {!isSplit && <TaskSlot id={id} />}
            </span>
          ))}
        </span>
        <span className="planner-task-label">
          {isSplit
            ? content.taskStripSplit
            : content.taskStripLabel(hoursFormat.format(taskHours))}
        </span>
      </div>

      <div className="planner-week">
        {plan.map((day, dayIndex) => (
          <div
            key={`head-${day.key}`}
            className="planner-day-head"
            style={{ gridColumn: dayIndex + 1 }}
            data-after-deadline={day.isAfterDeadline ? "" : undefined}
            aria-hidden
          >
            {content.dayShort[day.key]}
            {dayIndex === deadlineIndex && (
              <span className="deadline-flag" data-flip-id="deadline-flag">
                {content.deadlineFlag}
              </span>
            )}
          </div>
        ))}

        <input
          type="range"
          className="deadline-input"
          min={earliestDeadlineIndex}
          max={latestDeadlineIndex}
          step={1}
          value={deadlineIndex}
          aria-label={content.sliderLabel}
          aria-valuetext={summaryText}
          onChange={(event) => moveDeadline(Number(event.target.value))}
        />

        {plan.map((day, dayIndex) => (
          <div
            key={`day-${day.key}`}
            className="planner-day"
            data-blocked={day.isBlocked ? "" : undefined}
            data-deadline={day.isDeadline ? "" : undefined}
            data-after-deadline={day.isAfterDeadline ? "" : undefined}
            style={
              {
                gridColumn: dayIndex + 1,
                "--capacity-slots": day.isBlocked
                  ? referenceFreeSlots
                  : day.freeSlots,
              } as CSSProperties
            }
            aria-hidden
          >
            <span className="planner-capacity">
              {day.isBlocked && (
                <span className="planner-blocked-label">
                  {content.blockedLabel}
                </span>
              )}
              {day.isDeadline && !day.isBlocked && (
                <span className="planner-blocked-label">
                  {content.dueDayLabel}
                </span>
              )}
            </span>
            <span className="planner-slots">
              {isSplit &&
                day.slotIds.map((id) => (
                  <TaskSlot key={id} id={id} status={day.status} />
                ))}
            </span>
          </div>
        ))}

        {plan.map((day, dayIndex) => (
          <span
            key={`hours-${day.key}`}
            className="planner-day-hours"
            style={{ gridColumn: dayIndex + 1 }}
            data-status={isSplit ? (day.status ?? undefined) : undefined}
            aria-hidden
          >
            {isSplit && day.hours > 0
              ? content.hoursShort(hoursFormat.format(day.hours))
              : ""}
          </span>
        ))}
      </div>

      <p className="planner-summary" aria-live="polite">
        <span
          className="planner-status"
          data-status={summary.status}
          aria-hidden
        >
          {content.status[summary.status]}
        </span>
        {summaryText}
      </p>
      <p className="planner-note">{content.freeTimeNote}</p>
    </div>
  );
}
