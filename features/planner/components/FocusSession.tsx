"use client";

import { useEffect, useId, useMemo, useState, useTransition } from "react";
import { PiPauseBold, PiPlayBold, PiSkipForwardBold, PiStopBold } from "react-icons/pi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Language } from "@/lib/preferences";
import { finishFocusSession } from "../actions";
import { formatHours, plannerContent } from "../content";
import { focusContent } from "../focus-content";
import { slotMinutes } from "../domain/schedule";
import { sessionBlocks } from "../domain/wellbeing";

type Phase = "ready" | "running" | "paused" | "rate";

const second = 1000;
const ratings = [1, 2, 3, 4, 5] as const;

function clock(ms: number) {
  const total = Math.max(0, Math.ceil(ms / second));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * One sitting of today's installment, cut into focus blocks with breaks in
 * between. Time is measured from timestamps, so a background tab that
 * throttles timers still shows the right time. At the end the person rates
 * how heavy it felt; that rating feeds the learned difficulty weights.
 */
export default function FocusSession({
  deadlineId,
  title,
  minutes,
  focusMinutes,
  breakMinutes,
  nextStep,
  language,
  onClose,
}: {
  deadlineId: string;
  title: string;
  minutes: number;
  focusMinutes: number;
  breakMinutes: number;
  nextStep: string | null;
  language: Language;
  onClose: () => void;
}) {
  const content = focusContent[language];
  const errors = plannerContent[language].errors;
  const id = useId();
  const blocks = useMemo(() => sessionBlocks(minutes, focusMinutes, breakMinutes), [minutes, focusMinutes, breakMinutes]);

  const [phase, setPhase] = useState<Phase>("ready");
  const [index, setIndex] = useState(0);
  const [endsAt, setEndsAt] = useState(0);
  const [leftMs, setLeftMs] = useState(blocks[0].minutes * 60 * second);
  const [focusedMs, setFocusedMs] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [worked, setWorked] = useState(slotMinutes);
  const [saving, startSaving] = useTransition();

  const block = blocks[index];
  const blockMs = block.minutes * 60 * second;

  // Leaving the current block: count its focus time, then go on or finish.
  function advance(spentMs: number) {
    const focused = focusedMs + (block.kind === "focus" ? spentMs : 0);
    setFocusedMs(focused);
    const nextIndex = index + 1;
    if (nextIndex >= blocks.length) {
      toRating(focused);
      return;
    }
    const next = blocks[nextIndex];
    setIndex(nextIndex);
    setLeftMs(next.minutes * 60 * second);
    if (next.kind === "break") {
      // Breaks start on their own: the point is to stop working.
      setEndsAt(Date.now() + next.minutes * 60 * second);
      setPhase("running");
      setNotice(content.breakNow);
    } else {
      setPhase("ready");
      setNotice(content.backToWork);
    }
  }

  function toRating(focused: number) {
    const slots = Math.round(focused / (slotMinutes * 60 * second));
    setWorked(Math.min(minutes, Math.max(slotMinutes, slots * slotMinutes)));
    setPhase("rate");
    setNotice(content.allDone);
  }

  useEffect(() => {
    if (phase !== "running") return;
    const tick = () => {
      const left = endsAt - Date.now();
      if (left <= 0) advance(blockMs);
      else setLeftMs(left);
    };
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
    // advance reads the latest state on each render; the interval restarts with it.
  });

  // The tab title shows the countdown, so it is visible from another tab.
  useEffect(() => {
    if (phase !== "running" && phase !== "paused") return;
    const previous = document.title;
    document.title = `${clock(leftMs)} · ${block.kind === "focus" ? content.focusBlock : content.breakBlock}`;
    return () => {
      document.title = previous;
    };
  }, [phase, leftMs, block.kind, content]);

  function start() {
    setNotice(null);
    setEndsAt(Date.now() + leftMs);
    setPhase("running");
  }

  function pause() {
    setLeftMs(Math.max(0, endsAt - Date.now()));
    setPhase("paused");
  }

  function spentSoFar() {
    const left = phase === "running" ? Math.max(0, endsAt - Date.now()) : leftMs;
    return blockMs - left;
  }

  function save() {
    startSaving(async () => {
      const result = await finishFocusSession({ deadlineId, minutes: worked, effortRating: rating });
      if (!result.ok) {
        toast.error(errors[result.code] ?? errors.save_failed);
        return;
      }
      toast.success(content.saved(title));
      onClose();
    });
  }

  const blockName =
    block.kind === "focus" ? content.focusBlock : block.long ? content.longBreakBlock : content.breakBlock;

  if (phase === "rate") {
    const workedOptions = Array.from({ length: minutes / slotMinutes }, (_, i) => (i + 1) * slotMinutes);
    return (
      <div className="grid gap-5">
        <p className="font-bold" role="status">
          {notice}
        </p>
        <fieldset className="grid gap-2">
          <legend className="text-base font-extrabold">{content.rateTitle}</legend>
          <p className="text-sm text-muted-foreground">{content.rateIntro}</p>
          <div className="rating-scale mt-1">
            {ratings.map((value) => (
              <label key={value} data-checked={rating === value ? "" : undefined}>
                <input
                  type="radio"
                  name={`${id}-rating`}
                  value={value}
                  checked={rating === value}
                  onChange={() => setRating(value)}
                  className="sr-only"
                />
                <strong aria-hidden>{value}</strong>
                <span>{content.ratings[value]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-2">
          <label htmlFor={`${id}-worked`} className="text-sm font-bold">
            {content.workedLabel}
          </label>
          <select
            id={`${id}-worked`}
            value={worked}
            aria-describedby={`${id}-worked-hint`}
            onChange={(event) => setWorked(Number(event.target.value))}
            className="h-11 w-full max-w-60 rounded-sm border-2 border-input bg-surface px-2 text-base hover:border-foreground focus-visible:border-foreground md:text-sm"
          >
            {workedOptions.map((value) => (
              <option key={value} value={value}>
                {formatHours(value, language)}
              </option>
            ))}
          </select>
          <p id={`${id}-worked-hint`} className="text-xs text-muted-foreground">
            {content.workedHint}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="button" size="lg" className="h-11" disabled={saving} onClick={save}>
            {saving ? content.saving : content.save}
          </Button>
          <Button type="button" variant="ghost" size="lg" className="h-11" disabled={saving} onClick={onClose}>
            {content.discard}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      <p className="text-sm leading-relaxed text-muted-foreground">{content.intro(focusMinutes, breakMinutes)}</p>
      {nextStep && (
        <p className="next-step text-sm">
          <span className="font-bold">{content.nextStep}</span> {nextStep}
        </p>
      )}

      <div className="paper-sheet grid gap-3" data-focus>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm font-extrabold">{blockName}</p>
          <p className="text-xs font-bold text-muted-foreground">{content.blockOf(index + 1, blocks.length)}</p>
        </div>
        {/* Announced only on block changes, not every second. */}
        <p className="focus-clock" aria-hidden>
          {clock(leftMs)}
        </p>
        <div className="focus-track" role="img" aria-label={`${content.trackLabel}: ${content.blockOf(index + 1, blocks.length)}`}>
          {blocks.map((item, position) => (
            <span
              key={position}
              data-kind={item.kind}
              data-state={position < index ? "done" : position === index ? "now" : undefined}
              style={{ flex: item.minutes }}
            />
          ))}
        </div>
      </div>

      <p aria-live="polite" className="min-h-6 text-sm font-semibold">
        {notice}
      </p>

      <div className="flex flex-wrap gap-2">
        {phase === "running" ? (
          <Button type="button" size="lg" className="h-11" onClick={pause}>
            <PiPauseBold aria-hidden />
            {content.pause}
          </Button>
        ) : (
          <Button type="button" size="lg" className="h-11" onClick={start}>
            <PiPlayBold aria-hidden />
            {phase === "paused" ? content.resume : content.begin}
          </Button>
        )}
        <Button type="button" variant="outline" size="lg" className="h-11" onClick={() => advance(spentSoFar())}>
          <PiSkipForwardBold aria-hidden />
          {content.skip}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="lg"
          className="h-11"
          onClick={() => toRating(focusedMs + (block.kind === "focus" ? spentSoFar() : 0))}
        >
          <PiStopBold aria-hidden />
          {content.finishEarly}
        </Button>
      </div>
    </div>
  );
}
