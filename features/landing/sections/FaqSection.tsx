"use client";

import { useRef } from "react";
import { useOpenDetailsOnHash } from "@/hooks/useOpenDetailsOnHash";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  entranceDistance,
  motionDuration,
  motionEase,
  motionQuery,
  motionStagger,
  scrollStart,
} from "@/lib/motion";
import SectionHeading from "../components/SectionHeading";
import StickerField from "../components/StickerField";
import { faqContent } from "../content/faq";
import { sectionIds } from "../content/localized";
import { QuestionDoodle } from "../illustrations/Doodles";
import { useLanguage } from "@/lib/preferences";
import "./faq-section.css";

/*
 * The question mark is written once beside the heading and its dot drops in
 * last; the questions are then laid down one after another like index cards.
 */
export default function FaqSection() {
  const language = useLanguage();
  const content = faqContent[language];
  const sectionRef = useRef<HTMLElement>(null);
  useOpenDetailsOnHash();

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap
          .timeline({
            scrollTrigger: { trigger: ".question-doodle", start: scrollStart.enter, once: true },
          })
          .from(".question-doodle [data-draw]", {
            drawSVG: "0%",
            duration: motionDuration.entrance,
            ease: motionEase.settle,
          })
          .from(".question-dot", {
            y: -entranceDistance.far,
            autoAlpha: 0,
            duration: motionDuration.settle,
            ease: motionEase.slap,
          });

        gsap.from(".faq-item", {
          x: entranceDistance.near,
          autoAlpha: 0,
          duration: motionDuration.shift,
          ease: motionEase.settle,
          stagger: motionStagger.base,
          scrollTrigger: { trigger: ".faq-list", start: scrollStart.enter, once: true },
        });
      });
      return () => media.revert();
    },
    { scope: sectionRef, dependencies: [language], revertOnUpdate: true },
  );

  return (
    <section
      ref={sectionRef}
      id={sectionIds.faq}
      tabIndex={-1}
      className="faq-section"
      aria-labelledby="faq-title"
    >
      <StickerField
        items={[
          { kind: "burst", at: { bottom: "2.5rem", left: "30%" }, size: 4.5, fill: "var(--first-colors-of-spring)", rotate: -6, wide: true },
          { kind: "sparkle", at: { bottom: "9rem", left: "22%" }, size: 2.75, fill: "var(--mantis)", rotate: 10, wide: true },
        ]}
      />
      <div className="faq-aside">
        <SectionHeading
          id="faq-title"
          tag={content.label}
          lead={content.headingLead}
          emphasis={content.headingEmphasis}
          intro={content.intro}
        >
          <QuestionDoodle />
        </SectionHeading>
      </div>

      <div className="faq-list">
        {content.entries.map((entry) => (
          <details key={entry.id} id={entry.id} className="faq-item">
            <summary>
              <span>{entry.question}</span>
              <span className="faq-toggle" aria-hidden />
            </summary>
            <div className="faq-answer">
              <p>{entry.answer}</p>
              {entry.link && (
                <a href={entry.link.href} className="faq-link">
                  {entry.link.label}
                </a>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
