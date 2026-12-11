"use client";

import { PiCheckBold, PiFilePdfBold } from "react-icons/pi";
import type { FeaturesContent } from "../content/features";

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

/* The file chip, the assistant's estimate, and the roadmap it drafted. */
export function FilePreview({ content }: PreviewProps) {
  const { file } = content;
  return (
    <div className="preview-card">
      <p className="preview-sample">{content.sampleLabel}</p>
      <p className="file-chip">
        <PiFilePdfBold aria-hidden />
        {file.fileName}
      </p>
      <p className="file-estimate">
        <span>{file.difficulty}</span>
        <span>{file.estimate}</span>
      </p>
      <ol className="file-steps">
        {file.steps.map((step) => (
          <li key={step.title} data-done={step.done ? "" : undefined}>
            <span className="file-step-box" aria-hidden>
              {step.done && <PiCheckBold />}
            </span>
            <span>{step.title}</span>
            <span className="file-step-time">{step.time}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* The focus timer and a thin seven-day bar chart from the Stats page. */
export function FocusPreview({ content }: PreviewProps) {
  const { focus } = content;
  const most = Math.max(...focus.days.map((entry) => entry.hours));
  return (
    <div className="preview-card">
      <p className="preview-sample">{content.sampleLabel}</p>
      <div className="focus-preview-clock">
        <span className="focus-preview-label">{focus.clockLabel}</span>
        <strong>{focus.clock}</strong>
        <span className="focus-preview-label">{focus.breakNote}</span>
      </div>
      <figure className="focus-preview-week">
        <figcaption>{focus.weekLabel}</figcaption>
        <ol>
          {focus.days.map((entry) => (
            <li key={entry.day}>
              <span className="focus-preview-track" aria-hidden>
                <span
                  className="focus-preview-bar"
                  style={{ height: `${(entry.hours / most) * 100}%` }}
                />
              </span>
              <span className="focus-preview-day">
                {entry.day}
                <span className="sr-only">
                  {`: ${entry.hours} ${focus.hoursUnit}`}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </figure>
    </div>
  );
}
