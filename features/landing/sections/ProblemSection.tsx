"use client";

import { sectionIds } from "../content/localized";
import { problemContent } from "../content/problem";
import { useLanguage } from "@/lib/preferences";
import "./problem-section.css";

/* A short statement and the three deadlines it talks about, side by side.
   Static on purpose: the hero above already carries the motion. */
export default function ProblemSection() {
  const content = problemContent[useLanguage()];

  return (
    <section
      id={sectionIds.problem}
      className="problem-section"
      aria-labelledby="problem-title"
    >
      <h2 id="problem-title" className="problem-statement">
        {content.statement}
      </h2>
      <ul className="problem-pileup" aria-label={content.pileUpLabel}>
        {content.pileUp.map((item) => (
          <li key={item.task}>
            {item.task}
            <span>{item.due}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
