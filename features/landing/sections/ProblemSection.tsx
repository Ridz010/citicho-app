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
import StickerField from "../components/StickerField";
import { problemContent } from "../content/problem";
import { CircleScribble, MoonDoodle } from "../illustrations/Doodles";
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
        gsap.from(".problem-lead .section-tag", {
          scale: 1.8,
          rotation: -24,
          y: -entranceDistance.near,
          autoAlpha: 0,
          duration: motionDuration.settle,
          ease: motionEase.slap,
          scrollTrigger: { trigger: ".problem-lead", start: scrollStart.enter, once: true },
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
          )
          .from(
            ".circle-scribble [data-draw]",
            { drawSVG: "0%", duration: motionDuration.entrance, ease: motionEase.settle },
            "-=0.2",
          )
          .from(".moon-doodle [data-draw]", { drawSVG: "0%", duration: motionDuration.shift }, "<")
          .from(".moon-z", {
            autoAlpha: 0,
            scale: 0,
            transformOrigin: "50% 50%",
            duration: motionDuration.settle,
            ease: motionEase.slap,
            stagger: motionStagger.loose,
          });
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
      <StickerField
        items={[
          { kind: "sparkle", at: { top: "2.5rem", right: "44%" }, size: 3.5, fill: "#f8a5b8", rotate: -12, wide: true },
          { kind: "scribble", at: { bottom: "1rem", left: "34%" }, size: 7, wide: true },
        ]}
      />
      <span className="problem-flight-stop" aria-hidden {...flightStopProps("via")} />
      <div className="problem-lead">
        <p className="section-tag">{content.label}</p>
        <InkReveal text={content.statement} className="problem-statement" />
      </div>

      <figure className="pile-week" data-depth="near">
        <div className="pile-head">
          <figcaption>{content.weekTitle}</figcaption>
          <span>{content.sampleLabel}</span>
        </div>
        <div className="pile-board">
          <ol className="pile-days">
            {content.days.map((entry, index) => (
              <li key={entry.day} data-busy={entry.tasks.length > 0 ? "" : undefined}>
                <span className="pile-stack">
                  {index === content.days.length - 1 && <MoonDoodle />}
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
          <CircleScribble />
        </div>
        <p className="pile-note">{content.note}</p>
      </figure>
    </section>
  );
}
