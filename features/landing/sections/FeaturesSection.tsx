"use client";

import { useRef, type ComponentType } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  motionDuration,
  motionEase,
  motionQuery,
  motionStagger,
  scrollStart,
} from "@/lib/motion";
import {
  DemoPreview,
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
import { MarkerStroke } from "../InkMarks";
import { useLanguage } from "../preferences";
import "./features-section.css";

const previews: Record<
  FeatureId,
  ComponentType<{ content: FeaturesContent }>
> = {
  plan: PlanPreview,
  map: MapPreview,
  simulator: SimulatorPreview,
  demo: DemoPreview,
};

export default function FeaturesSection() {
  const language = useLanguage();
  const content = featuresContent[language];
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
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

  return (
    <section
      ref={sectionRef}
      id={sectionIds.features}
      tabIndex={-1}
      className="features-section"
      aria-labelledby="features-title"
    >
      <div className="features-header">
        <div>
          <p className="section-tag">{content.label}</p>
          <h2 id="features-title" className="section-title">
            {content.headingLead}{" "}
            <span className="title-emphasis">
              {content.headingEmphasis}
              <MarkerStroke />
            </span>
          </h2>
        </div>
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
              <div className="feature-preview">
                <Preview content={content} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
