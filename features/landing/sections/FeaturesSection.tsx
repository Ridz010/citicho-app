"use client";

import type { ComponentType } from "react";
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
import { MarkerStroke } from "@/components/ui/InkMarks";
import { useLanguage } from "@/lib/preferences";
import "./features-section.css";

const previews: Record<FeatureId, ComponentType<{ content: FeaturesContent }>> = {
  plan: PlanPreview,
  file: FilePreview,
  focus: FocusPreview,
};

export default function FeaturesSection() {
  const content = featuresContent[useLanguage()];

  return (
    <section
      id={sectionIds.features}
      tabIndex={-1}
      className="features-section"
      aria-labelledby="features-title"
    >
      <h2 id="features-title" className="section-title">
        {content.headingLead}{" "}
        <span className="title-emphasis">
          {content.headingEmphasis}
          <MarkerStroke />
        </span>
      </h2>
      <p className="section-intro">{content.intro}</p>

      <div className="feature-ledger">
        {content.entries.map((entry) => {
          const Preview = previews[entry.id];
          return (
            <article key={entry.id} className="feature-row" data-feature={entry.id}>
              <div className="feature-text">
                <h3>{entry.name}</h3>
                <p className="feature-description">{entry.description}</p>
              </div>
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
