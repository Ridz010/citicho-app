"use client";

import { useRef, useState, useTransition } from "react";
import { PiChatCircleTextBold } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionQuery, motionStagger } from "@/lib/motion";
import type { Language } from "@/lib/preferences";
import { requestWeeklyBrief } from "../actions";
import { assistantContent, modelLabel } from "../content";
import type { WeeklyBrief } from "../domain";

/**
 * Advice on demand, never on page load: each request costs a model call and
 * counts toward the hourly limit, so the person decides when to ask.
 */
export default function PlanCoach({
  language,
  hasActiveDeadlines,
}: {
  language: Language;
  hasActiveDeadlines: boolean;
}) {
  const content = assistantContent[language];
  const rootRef = useRef<HTMLElement>(null);
  const [answer, setAnswer] = useState<{ brief: WeeklyBrief; model: string } | null>(null);
  const brief = answer?.brief ?? null;
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useGSAP(
    () => {
      if (!brief) return;
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from("[data-tip]", {
          x: -16,
          autoAlpha: 0,
          duration: motionDuration.settle,
          ease: motionEase.settle,
          stagger: motionStagger.loose,
        });
      });
      return () => media.revert();
    },
    { scope: rootRef, dependencies: [brief], revertOnUpdate: true },
  );

  function ask() {
    setError(null);
    startTransition(async () => {
      const result = await requestWeeklyBrief({ language });
      if (result.ok) setAnswer({ brief: result.data, model: result.model });
      else setError(content.errors[result.code] ?? content.errors.upstream);
    });
  }

  return (
    <section ref={rootRef} className="paper-plain" aria-labelledby="plan-coach-title" aria-busy={pending}>
      <h2 id="plan-coach-title" className="sheet-title flex items-center gap-2">
        <PiChatCircleTextBold aria-hidden className="size-5 text-primary" />
        {content.coach.title}
      </h2>
      <p className="sheet-intro">{hasActiveDeadlines ? content.coach.intro : content.coach.empty}</p>

      <div aria-live="polite">
        {pending && (
          <div className="mt-4 grid gap-2" aria-hidden>
            <span className="skeleton-cell h-4 w-4/5" />
            <span className="skeleton-cell h-3 w-full" />
            <span className="skeleton-cell h-3 w-11/12" />
          </div>
        )}
        {!pending && error && (
          <p role="alert" className="mt-4 rounded-sm border-2 border-foreground px-3 py-2 text-sm font-semibold">
            {error}
          </p>
        )}
        {!pending && brief && (
          <div className="mt-4 grid gap-3">
            <p className="font-bold leading-snug">{brief.headline}</p>
            <ol className="grid gap-2">
              {brief.tips.map((tip, index) => (
                <li key={tip} data-tip className="flex gap-2.5 text-sm leading-relaxed">
                  <span
                    aria-hidden
                    className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-[4px] border-[1.5px] border-foreground bg-accent text-[0.7rem] font-extrabold text-accent-foreground"
                  >
                    {index + 1}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ol>
            <p className="text-xs leading-relaxed text-muted-foreground">{content.coach.source(modelLabel(answer!.model))}</p>
          </div>
        )}
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="mt-4 h-11"
        disabled={pending || !hasActiveDeadlines}
        onClick={ask}
      >
        {pending ? content.coach.pending : brief ? content.coach.again : content.coach.submit}
      </Button>
    </section>
  );
}
