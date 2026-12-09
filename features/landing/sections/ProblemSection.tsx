"use client";

import InkReveal from "@/components/ui/InkReveal";
import { sectionIds } from "../content/localized";
import { problemContent } from "../content/problem";
import { useLanguage } from "../preferences";
import "./problem-section.css";

export default function ProblemSection() {
  const content = problemContent[useLanguage()];

  return (
    <section
      id={sectionIds.problem}
      className="problem-section"
      aria-label={content.label}
    >
      <p className="section-tag">{content.label}</p>
      <InkReveal text={content.statement} className="problem-statement" />
      <ul className="problem-pileup">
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
