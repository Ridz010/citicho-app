"use client";

import { useRef, type ComponentType } from "react";
import ScrollEntrance from "@/components/ui/ScrollEntrance";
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
  MapPreview,
  PlanPreview,
  SimulatorPreview,
} from "../components/FeaturePreviews";
import {
  featuresContent,
  type FeatureId,
  type FeaturesContent,
} from "../content/features";
import { sectionIds } from "../content/localized";
import { MarkerStroke } from "@/components/ui/InkMarks";
import { useLanguage } from "@/lib/preferences";
import "./features-section.css";

const previews: Record<
  FeatureId,
  ComponentType<{ content: FeaturesContent }>
> = {
  plan: PlanPreview,
  map: MapPreview,
  simulator: SimulatorPreview,
};

export default function FeaturesSection() {
  const language = useLanguage();
  const content = featuresContent[language];
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.utils
          .toArray<HTMLElement>(".feature-row")
          .forEach((row, index) => {
            const side = index % 2 === 0 ? -1 : 1;
            gsap
              .timeline({
                scrollTrigger: {
                  trigger: row,
                  start: scrollStart.enter,
                  once: true,
                },
              })
              .from(row.querySelectorAll("h3, .feature-description"), {
                x: side * entranceDistance.far,
                autoAlpha: 0,
                duration: motionDuration.entrance,
                ease: motionEase.settle,
                stagger: motionStagger.base,
              })
              .from(
                row.querySelector(".feature-preview > *"),
                {
                  y: entranceDistance.near,
                  rotation: -side * entranceTurnDeg.paper,
                  autoAlpha: 0,
                  duration: motionDuration.entrance,
                  ease: motionEase.drop,
                },
                "<0.1",
              );
          });
        gsap.from(".heat-cell", {
          scaleY: 0,
          transformOrigin: "50% 100%",
          duration: motionDuration.settle,
          ease: motionEase.settle,
          stagger: motionStagger.base,
          scrollTrigger: {
            trigger: ".heatmap",
            start: scrollStart.focus,
            once: true,
          },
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
      id={sectionIds.features}
      tabIndex={-1}
      className="features-section"
      aria-labelledby="features-title"
    >
      <div className="features-header">
        <ScrollEntrance entrance="laid">
          <p className="section-tag">{content.label}</p>
          <h2 id="features-title" className="section-title">
            {content.headingLead}{" "}
            <span className="title-emphasis">
              {content.headingEmphasis}
              <MarkerStroke />
            </span>
          </h2>
        </ScrollEntrance>
        <p className="features-note">{content.buildNote}</p>
      </div>

      <div className="feature-ledger">
        {content.entries.map((entry) => {
          const Preview = previews[entry.id];
          return (
            <article
              key={entry.id}
              className="feature-row"
              data-feature={entry.id}
            >
              <h3>{entry.name}</h3>
              <p className="feature-description">{entry.description}</p>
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
