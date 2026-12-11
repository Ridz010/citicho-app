"use client";

import { useRef } from "react";
import ScrollEntrance from "@/components/ui/ScrollEntrance";
import { useParallax } from "@/hooks/useParallax";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  motionDuration,
  motionEase,
  motionQuery,
  motionStagger,
  scrollStart,
} from "@/lib/motion";
import { benefitsContent, type BenefitNote } from "../content/benefits";
import { sectionIds } from "../content/localized";
import SectionHeading from "../components/SectionHeading";
import StickerField from "../components/StickerField";
import { CapacityGauge, MovedSession } from "../illustrations/BenefitDrawings";
import { HandArrow } from "../illustrations/Doodles";
import { flightStopProps, flightStopQuery } from "../model/flight";
import { useLanguage } from "@/lib/preferences";
import "./benefits-section.css";

const noteDrawings: Record<BenefitNote["id"], () => React.JSX.Element> = {
  capacity: CapacityGauge,
  adjust: MovedSession,
};

/*
 * The paper plane lands on the schedule sheet; the session cells pop in at
 * that moment, so the task "sent" from the hero arrives as three sessions.
 */
export default function BenefitsSection() {
  const language = useLanguage();
  const content = benefitsContent[language];
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from(".session-cell", {
          scale: 0,
          autoAlpha: 0,
          duration: motionDuration.settle,
          ease: motionEase.settle,
          stagger: motionStagger.tight,
          scrollTrigger: {
            trigger: flightStopQuery("land"),
            start: scrollStart.land,
            once: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(".benefit-arrow").forEach((arrow) => {
          gsap.from(arrow.querySelectorAll("[data-draw]"), {
            drawSVG: "0%",
            duration: motionDuration.shift,
            ease: motionEase.settle,
            stagger: motionStagger.loose * 3,
            scrollTrigger: { trigger: arrow, start: scrollStart.focus, once: true },
          });
        });
        gsap.from(".schedule-week", {
          scale: 1.8,
          rotation: -20,
          autoAlpha: 0,
          duration: motionDuration.settle,
          ease: motionEase.slap,
          scrollTrigger: { trigger: ".schedule-sheet", start: scrollStart.enter, once: true },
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
      id={sectionIds.benefits}
      tabIndex={-1}
      className="benefits-section"
      aria-labelledby="benefits-title"
    >
      <StickerField
        items={[
          { kind: "burst", at: { top: "2rem", right: "6%" }, size: 5, rotate: 10 },
          { kind: "smile", at: { top: "5.5rem", right: "17%" }, size: 3, rotate: 8, wide: true },
          { kind: "heart", at: { bottom: "1.5rem", left: "-1rem" }, size: 3.25, rotate: -14, wide: true },
        ]}
      />
      <SectionHeading
        id="benefits-title"
        tag={content.label}
        lead={content.headingLead}
        emphasis={content.headingEmphasis}
        intro={content.caption}
      />

      <div className="benefits-board">
        <article className="schedule-sheet">
          <span className="sheet-flight-stop" aria-hidden {...flightStopProps("land")} />
          <p className="schedule-week">{content.schedule.week}</p>
          <h3>{content.schedule.title}</h3>
          <p className="schedule-lead">{content.schedule.lead}</p>
          <ol className="session-list">
            {content.schedule.sessions.map((session) => (
              <li key={session.day}>
                <span className="session-day">{session.day}</span>
                <span className="session-cells" aria-hidden>
                  {Array.from({ length: session.cells }, (_, index) => (
                    <span key={index} className="session-cell" />
                  ))}
                </span>
                <span className="session-activity">{session.activity}</span>
                <span className="session-hours">{session.hours}</span>
              </li>
            ))}
          </ol>
        </article>

        {content.notes.map((note, index) => {
          const Drawing = noteDrawings[note.id];
          return (
            <ScrollEntrance
              key={note.id}
              entrance="laid"
              delay={index * motionStagger.loose}
              className="benefit-note-slot"
            >
              <HandArrow className="doodle hand-arrow benefit-arrow" />
              <article className="benefit-note" data-note={note.id} data-depth="near">
                <Drawing />
                <div>
                  <h3>{note.title}</h3>
                  <p>{note.description}</p>
                </div>
              </article>
            </ScrollEntrance>
          );
        })}
      </div>
    </section>
  );
}
