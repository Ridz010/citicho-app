"use client";

import { benefitsContent, type BenefitNote } from "../content/benefits";
import { sectionIds } from "../content/localized";
import { CapacityGauge, MovedSession } from "../illustrations/BenefitDrawings";
import { MarkerStroke } from "@/components/ui/InkMarks";
import { useLanguage } from "@/lib/preferences";
import "./benefits-section.css";

const noteDrawings: Record<BenefitNote["id"], () => React.JSX.Element> = {
  capacity: CapacityGauge,
  adjust: MovedSession,
};

export default function BenefitsSection() {
  const content = benefitsContent[useLanguage()];

  return (
    <section
      id={sectionIds.benefits}
      tabIndex={-1}
      className="benefits-section"
      aria-labelledby="benefits-title"
    >
      <div className="benefits-header">
        <h2 id="benefits-title" className="section-title">
          {content.headingLead}{" "}
          <span className="title-emphasis">
            {content.headingEmphasis}
            <MarkerStroke />
          </span>
        </h2>
        <p className="section-intro">{content.caption}</p>
      </div>

      <div className="benefits-board">
        <article className="schedule-sheet">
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

        {content.notes.map((note) => {
          const Drawing = noteDrawings[note.id];
          return (
            <article key={note.id} className="benefit-note" data-note={note.id}>
              <Drawing />
              <div>
                <h3>{note.title}</h3>
                <p>{note.description}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
