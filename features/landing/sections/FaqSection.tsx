"use client";

import ScrollEntrance from "@/components/ui/ScrollEntrance";
import { useOpenDetailsOnHash } from "@/hooks/useOpenDetailsOnHash";
import { faqContent } from "../content/faq";
import { sectionIds } from "../content/localized";
import { MarkerStroke } from "@/components/ui/InkMarks";
import { useLanguage } from "@/lib/preferences";
import "./faq-section.css";

export default function FaqSection() {
  const content = faqContent[useLanguage()];
  useOpenDetailsOnHash();

  return (
    <section
      id={sectionIds.faq}
      tabIndex={-1}
      className="faq-section"
      aria-labelledby="faq-title"
    >
      <div className="faq-aside">
        <ScrollEntrance entrance="laid">
          <p className="section-tag">{content.label}</p>
          <h2 id="faq-title" className="section-title">
            {content.headingLead}{" "}
            <span className="title-emphasis">
              {content.headingEmphasis}
              <MarkerStroke />
            </span>
          </h2>
          <p className="faq-intro">{content.intro}</p>
        </ScrollEntrance>
      </div>

      <div className="faq-list">
        {content.entries.map((entry) => (
          <details key={entry.id} id={entry.id} className="faq-item">
            <summary>
              <span>{entry.question}</span>
              <span className="faq-toggle" aria-hidden />
            </summary>
            <div className="faq-answer">
              <p>{entry.answer}</p>
              {entry.link && (
                <a href={entry.link.href} className="faq-link">
                  {entry.link.label}
                </a>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
