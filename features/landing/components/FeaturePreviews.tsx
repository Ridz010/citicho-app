"use client";

import { Button } from "@/components/ui/button";
import type { FeaturesContent } from "../content/features";
import { useDemoDialog } from "./DemoDialog";

type PreviewProps = { content: FeaturesContent };

export function PlanPreview({ content }: PreviewProps) {
  return (
    <div className="preview-card">
      <p className="preview-sample">{content.sampleLabel}</p>
      <ol className="plan-preview">
        {content.plan.map((entry) => (
          <li key={entry.day}>
            <span className="plan-day">{entry.day}</span>
            <span className="plan-cells" aria-hidden>
              {Array.from({ length: entry.cells }, (_, index) => (
                <span key={index} />
              ))}
            </span>
            <span>{entry.task}</span>
            <span className="plan-hours">{entry.hours}</span>
          </li>
        ))}
      </ol>
      <p className="plan-leftover">{content.planLeftover}</p>
    </div>
  );
}

export function MapPreview({ content }: PreviewProps) {
  return (
    <figure className="preview-card">
      <p className="preview-sample">{content.sampleLabel}</p>
      <ol className="heatmap">
        {content.map.weeks.map((week) => (
          <li key={week.label} className="heat-week" data-status={week.status}>
            <span className="heat-cell" aria-hidden />
            <span className="heat-label">
              <strong>{week.label}</strong>
              {week.status === "hidden"
                ? content.map.hiddenShort
                : content.status[week.status]}
            </span>
          </li>
        ))}
      </ol>
      <p className="heat-footnote">{content.map.hiddenLabel}</p>
      <figcaption>{content.map.caption}</figcaption>
    </figure>
  );
}

export function SimulatorPreview({ content }: PreviewProps) {
  const { simulator, status } = content;
  return (
    <div className="preview-card">
      <p className="preview-sample">{content.sampleLabel}</p>
      <dl className="simulator-preview">
        <div>
          <dt>{simulator.before}</dt>
          <dd>
            {simulator.week}
            <span className="sim-status" data-status="overload">
              {status.overload}
            </span>
          </dd>
        </div>
        <div>
          <dt>{simulator.after}</dt>
          <dd>
            {simulator.week}
            <span className="sim-status" data-status="busy">
              {status.busy}
            </span>
          </dd>
        </div>
      </dl>
      <p className="sim-proposal">{simulator.proposal}</p>
    </div>
  );
}

export function DemoPreview({ content }: PreviewProps) {
  const { openDemo } = useDemoDialog();
  return (
    <div className="demo-preview">
      <Button
        variant="secondary"
        size="lg"
        className="min-h-11"
        onClick={openDemo}
      >
        {content.demoAction}
      </Button>
    </div>
  );
}
