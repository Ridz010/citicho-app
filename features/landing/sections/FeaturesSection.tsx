"use client";

import { useRef, type ComponentType } from "react";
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
import {
  FilePreview,
  FocusPreview,
  PlanPreview,
} from "../components/FeaturePreviews";
import {
  featuresContent,
  type FeatureId,
  type FeaturesContent,
} from "../content/features";
import { sectionIds } from "../content/localized";
import SectionHeading from "../components/SectionHeading";
import StickerField from "../components/StickerField";
import { HandArrow } from "../illustrations/Doodles";
import { useLanguage } from "@/lib/preferences";
import "./features-section.css";

const previews: Record<FeatureId, ComponentType<{ content: FeaturesContent }>> = {
  plan: PlanPreview,
  file: FilePreview,
  focus: FocusPreview,
};

/** Seconds the focus clock counts down once, then stops (well under 5 s). */
const clockDemoSeconds = 3;
const clockStartSeconds = 30 * 60;
const secondsPerMinute = 60;

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / secondsPerMinute);
  const seconds = Math.floor(totalSeconds % secondsPerMinute);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/*
 * Each row slides in from its own side. Inside, the preview acts out the
 * feature once: plan cells fill, the file chip drops in and roadmap steps get
 * ticked, the week bars grow and the focus clock counts down a few seconds.
 */
export default function FeaturesSection() {
  const language = useLanguage();
  const content = featuresContent[language];
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.utils.toArray<HTMLElement>(".feature-row").forEach((row, index) => {
          const side = index % 2 === 0 ? -1 : 1;
          gsap
            .timeline({
              scrollTrigger: { trigger: row, start: scrollStart.enter, once: true },
            })
            .from(row.querySelectorAll("h3, .feature-description"), {
              x: side * entranceDistance.far,
              autoAlpha: 0,
              duration: motionDuration.entrance,
              ease: motionEase.settle,
              stagger: motionStagger.base,
            })
            .from(
              row.querySelector(".preview-card"),
              {
                y: entranceDistance.near,
                rotation: -side * entranceTurnDeg.paper,
                autoAlpha: 0,
                duration: motionDuration.entrance,
                ease: motionEase.drop,
              },
              "<0.1",
            )
            .from(
              row.querySelectorAll(".feature-arrow [data-draw]"),
              {
                drawSVG: "0%",
                duration: motionDuration.shift,
                ease: motionEase.settle,
                stagger: motionStagger.loose * 3,
              },
              "-=0.4",
            );
        });

        const focus = { start: scrollStart.focus, once: true };

        gsap.from(".plan-cells span", {
          scale: 0,
          duration: motionDuration.settle,
          ease: motionEase.settle,
          stagger: motionStagger.tight,
          scrollTrigger: { ...focus, trigger: ".plan-preview" },
        });

        gsap
          .timeline({ scrollTrigger: { ...focus, trigger: ".file-steps" } })
          .from(".file-chip", {
            y: -entranceDistance.far,
            rotation: entranceTurnDeg.sticker,
            autoAlpha: 0,
            duration: motionDuration.entrance,
            ease: motionEase.drop,
          })
          .from(".file-estimate span", { autoAlpha: 0, x: -entranceDistance.near, stagger: motionStagger.base }, "-=0.3")
          .from(".file-steps li", { autoAlpha: 0, y: entranceDistance.near / 2, stagger: motionStagger.base }, "-=0.2")
          .from(".file-steps li[data-done] .file-step-box svg", {
            scale: 0,
            duration: motionDuration.settle,
            ease: motionEase.drop,
            stagger: motionStagger.loose,
          });

        gsap.from(".focus-preview-bar", {
          scaleY: 0,
          transformOrigin: "50% 100%",
          duration: motionDuration.settle,
          ease: motionEase.settle,
          stagger: motionStagger.base,
          scrollTrigger: { ...focus, trigger: ".focus-preview-week" },
        });

        const clock = sectionRef.current?.querySelector<HTMLElement>(".focus-preview-clock strong");
        if (clock) {
          const counter = { seconds: clockStartSeconds };
          gsap.to(counter, {
            seconds: clockStartSeconds - clockDemoSeconds,
            duration: clockDemoSeconds,
            ease: motionEase.linear,
            onUpdate: () => {
              clock.textContent = formatClock(Math.ceil(counter.seconds));
            },
            onComplete: () => {
              clock.textContent = formatClock(clockStartSeconds);
            },
            scrollTrigger: { ...focus, trigger: ".focus-preview-clock" },
          });
        }
      });
      return () => media.revert();
    },
    { scope: sectionRef, dependencies: [language], revertOnUpdate: true },
  );

  useParallax(sectionRef, [language]);

  return (
    <section
      ref={sectionRef}
      id={sectionIds.features}
      tabIndex={-1}
      className="features-section"
      aria-labelledby="features-title"
    >
      <StickerField
        items={[
          { kind: "sparkle", at: { top: "2.25rem", right: "8%" }, size: 4.25, rotate: 14 },
          { kind: "burst", at: { top: "6rem", right: "22%" }, size: 3.25, fill: "#f8a5b8", rotate: -8, wide: true },
          { kind: "smile", at: { bottom: "2rem", right: "2%" }, size: 3, rotate: -10, wide: true },
        ]}
      />
      <SectionHeading
        id="features-title"
        tag={content.label}
        lead={content.headingLead}
        emphasis={content.headingEmphasis}
        intro={content.intro}
      />

      <div className="feature-ledger">
        {content.entries.map((entry) => {
          const Preview = previews[entry.id];
          return (
            <article key={entry.id} className="feature-row" data-feature={entry.id}>
              <div className="feature-text">
                <h3>{entry.name}</h3>
                <p className="feature-description">{entry.description}</p>
                <HandArrow className="doodle hand-arrow feature-arrow" />
              </div>
              <div className="feature-preview" data-depth="near">
                <Preview content={content} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
