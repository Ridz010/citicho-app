"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { entranceDistance, motionDuration, motionEase, motionQuery, motionStagger } from "@/lib/motion";
import { useLanguage } from "@/lib/preferences";
import { guideContent } from "../guide-content";
import { PageHeading } from "./primitives";

const linkClass =
  "inline-flex min-h-11 items-center text-sm font-extrabold underline underline-offset-4 hover:decoration-2";

/**
 * The guide: the order to do things in, then the rules behind every number.
 * Used inside the dashboard and, unchanged, on the public /panduan page, so
 * both always say the same thing. The steps slide in once (full motion only).
 */
export default function GuideView() {
  const language = useLanguage();
  const content = guideContent[language];
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from("[data-guide-step]", {
          x: -entranceDistance.near,
          autoAlpha: 0,
          duration: motionDuration.settle,
          ease: motionEase.settle,
          stagger: motionStagger.base,
        });
        gsap.from("[data-guide-number]", {
          scale: 0,
          duration: motionDuration.settle,
          ease: motionEase.slap,
          stagger: motionStagger.base,
        });
      });
      return () => media.revert();
    },
    { scope: rootRef, dependencies: [language], revertOnUpdate: true },
  );

  return (
    <div ref={rootRef} className="app-page">
      <PageHeading lead={content.title} emphasis={content.emphasis} intro={content.intro} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="grid gap-6">
          <section className="paper-sheet" data-focus aria-labelledby="guide-flow">
            <h2 id="guide-flow" className="sheet-title">
              {content.flowTitle}
            </h2>
            <ol className="ledger mt-3">
              {content.flow.map((step, index) => (
                <li key={step.title} data-guide-step className="ledger-row grid-cols-[2.5rem_minmax(0,1fr)] items-start">
                  <span
                    data-guide-number
                    className="grid size-9 place-items-center rounded-full border-2 border-foreground bg-secondary font-heading text-lg leading-none tabular-nums"
                    aria-hidden
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold">{step.title}</p>
                    <p className="text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {content.sections.map((section) => (
            <section key={section.id} id={section.id} className="paper-plain scroll-mt-20" aria-labelledby={`${section.id}-title`}>
              <h2 id={`${section.id}-title`} className="sheet-title">
                {section.title}
              </h2>
              <div className="mt-2 grid gap-3 text-sm leading-relaxed">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.points && (
                  <ul className="list-disc space-y-1 pl-5">
                    {section.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
              </div>
              {section.link && (
                <Link href={section.link.href} className={`${linkClass} mt-2`}>
                  {section.link.label}
                </Link>
              )}
            </section>
          ))}
        </div>

        <nav aria-label={content.tocLabel} className="paper-plain lg:sticky lg:top-20">
          <p className="text-sm font-extrabold">{content.tocLabel}</p>
          <ul className="mt-1 grid">
            {content.sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="inline-flex min-h-11 items-center text-sm font-semibold underline-offset-4 hover:underline">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
