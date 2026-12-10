"use client";

import { useRef } from "react";
import InkReveal from "@/components/ui/InkReveal";
import { useParallax } from "@/hooks/useParallax";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  entranceDistance,
  entranceTurnDeg,
  motionDuration,
  motionEase,
  motionQuery,
  motionStagger,
  scrollStart,
} from "@/lib/motion";
import { sectionIds } from "../content/localized";
import { problemContent } from "../content/problem";
import { flightStopProps } from "../model/flight";
import { useLanguage } from "@/lib/preferences";
import "./problem-section.css";

/*
 * The statement lights up word by word as you read it. Beside it, a week sheet
 * shows the problem literally: Monday to Wednesday stay empty while the three
 * deadlines drop onto Thursday and Friday and pile up.
 */
export default function ProblemSection() {
  const language = useLanguage();
  const content = problemContent[language];
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: ".pile-week",
            start: scrollStart.enter,
            once: true,
          },
        });
        timeline
          .from(".pile-empty", {
            autoAlpha: 0,
            scaleY: 0.4,
            transformOrigin: "50% 100%",
            duration: motionDuration.settle,
            ease: motionEase.settle,
            stagger: motionStagger.tight,
          })
          .from(
            ".pile-task",
            {
              y: -entranceDistance.far * 1.6,
              rotation: entranceTurnDeg.sticker * 2,
              autoAlpha: 0,
              duration: motionDuration.entrance,
              ease: motionEase.drop,
              stagger: motionStagger.loose,
            },
            "-=0.2",
          )
          .from(
            ".pile-note",
            { autoAlpha: 0, y: entranceDistance.near, duration: motionDuration.settle },
            "-=0.3",
          );
      });
      return () => media.revert();
    },
    { scope: sectionRef, dependencies: [language], revertOnUpdate: true },
  );

  useParallax(sectionRef, [language]);

  return (
    <section
      ref={sectionRef}
      id={sectionIds.problem}
      className="problem-section"
    >
      <span className="problem-flight-stop" aria-hidden {...flightStopProps("via")} />
      <InkReveal text={content.statement} className="problem-statement" />

      <figure className="pile-week" data-depth="near">
        <div className="pile-head">
          <figcaption>{content.weekTitle}</figcaption>
          <span>{content.sampleLabel}</span>
        </div>
        <ol className="pile-days">
          {content.days.map((entry) => (
            <li key={entry.day} data-busy={entry.tasks.length > 0 ? "" : undefined}>
              <span className="pile-stack">
                {entry.tasks.length === 0 ? (
                  <span className="pile-empty">
                    <span>{content.emptyLabel}</span>
                  </span>
                ) : (
                  entry.tasks.map((task) => (
                    <span key={task} className="pile-task">
                      {task}
                    </span>
                  ))
                )}
              </span>
              <span className="pile-day">{entry.day}</span>
            </li>
          ))}
        </ol>
        <p className="pile-note">{content.note}</p>
      </figure>
    </section>
  );
}
