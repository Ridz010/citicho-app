"use client";

import Link from "next/link";
import { useRef } from "react";
import { PiArrowRightBold, PiLockSimpleBold } from "react-icons/pi";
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
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import SectionHeading from "../components/SectionHeading";
import StickerField from "../components/StickerField";
import { sectionIds } from "../content/localized";
import { togetherContent } from "../content/together";
import { TogetherIcon, TogetherScene } from "../illustrations/TogetherDrawings";
import "./together-section.css";

/*
 * "Bersama": the social side of CitiCho in plain words. On scroll the scene
 * draws its threads, the three people pop in and the task parts fill; the
 * cards follow one by one. Reduced motion shows everything in place.
 */
export default function TogetherSection() {
  const language = useLanguage();
  const content = togetherContent[language];
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        const enter = { start: scrollStart.enter, once: true };
        gsap
          .timeline({ scrollTrigger: { ...enter, trigger: ".together-scene" } })
          .from(".together-scene .together-sheet", {
            y: entranceDistance.near,
            rotation: entranceTurnDeg.paper,
            autoAlpha: 0,
            transformOrigin: "50% 50%",
            duration: motionDuration.settle,
            ease: motionEase.drop,
          })
          .from(
            ".together-scene .together-person",
            { scale: 0, transformOrigin: "50% 50%", duration: motionDuration.settle, ease: motionEase.slap, stagger: motionStagger.loose },
            "-=0.2",
          )
          .from(".together-scene [data-draw]", { drawSVG: "0%", duration: motionDuration.shift, ease: motionEase.settle, stagger: motionStagger.base }, "-=0.2")
          .from(".together-scene .together-part", { scaleX: 0, transformOrigin: "0% 50%", duration: motionDuration.settle, ease: motionEase.settle, stagger: motionStagger.loose }, "<")
          .from(".together-scene .together-flame", { scale: 0.4, autoAlpha: 0, transformOrigin: "50% 100%", duration: motionDuration.settle, ease: motionEase.slap });

        gsap.from(".together-card", {
          y: entranceDistance.near,
          autoAlpha: 0,
          duration: motionDuration.settle,
          ease: motionEase.settle,
          stagger: motionStagger.base,
          scrollTrigger: { ...enter, trigger: ".together-grid" },
        });
        gsap.from(".together-card [data-draw]", {
          drawSVG: "0%",
          duration: motionDuration.shift,
          ease: motionEase.settle,
          stagger: motionStagger.tight,
          scrollTrigger: { ...enter, trigger: ".together-grid" },
        });
        gsap.from(".together-flow li", {
          x: -entranceDistance.near,
          autoAlpha: 0,
          duration: motionDuration.settle,
          ease: motionEase.settle,
          stagger: motionStagger.loose,
          scrollTrigger: { ...enter, trigger: ".together-flow" },
        });
      });
      return () => media.revert();
    },
    { scope: sectionRef, dependencies: [language], revertOnUpdate: true },
  );

  return (
    <section ref={sectionRef} id={sectionIds.together} tabIndex={-1} className="together-section" aria-labelledby="together-title">
      <StickerField
        items={[
          { kind: "heart", at: { top: "2rem", right: "6%" }, size: 3.5, rotate: 10, fill: "#f8a5b8" },
          { kind: "sparkle", at: { bottom: "2.5rem", left: "2%" }, size: 3, rotate: -12, wide: true },
        ]}
      />
      <div className="together-head">
        <SectionHeading id="together-title" tag={content.label} lead={content.headingLead} emphasis={content.headingEmphasis} intro={content.intro} />
        <TogetherScene className="together-scene" />
      </div>

      <ol className="together-flow" aria-label={content.flowTitle}>
        {content.flow.map((step, index) => (
          <li key={step.title}>
            <span className="together-flow-number" aria-hidden>
              {index + 1}
            </span>
            <span>
              <strong>{step.title}</strong>
              <span>{step.body}</span>
            </span>
          </li>
        ))}
      </ol>

      <ul className="together-grid">
        {content.features.map((feature) => (
          <li key={feature.id} className="together-card">
            <TogetherIcon id={feature.id} className="together-icon" />
            <h3>{feature.name}</h3>
            <p>{feature.description}</p>
            <p className="together-example">{feature.example}</p>
          </li>
        ))}
      </ul>

      <div className="together-footer">
        <div className="together-privacy">
          <p className="together-privacy-title">
            <PiLockSimpleBold aria-hidden />
            {content.privacyTitle}
          </p>
          <ul>
            {content.privacy.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <div className="together-guide">
          <p>{content.guideHint}</p>
          <Link href={routes.publicGuide} className="together-guide-link">
            {content.guideLink}
            <PiArrowRightBold aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
