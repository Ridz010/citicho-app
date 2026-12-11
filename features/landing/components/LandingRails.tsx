"use client";

import { useRef, useState, type CSSProperties } from "react";
import {
  BurstSticker,
  HeartSticker,
  SmileDoodle,
  SparkleSticker,
} from "@/components/ui/Stickers";
import { useLanguage } from "@/lib/preferences";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionQuery } from "@/lib/motion";
import { railSections, railsContent, type RailSection } from "../content/rails";

const gridCells = 28;

/** One side gutter plus the column's own padding, where a rail can sit. */
const gutterClass =
  "absolute inset-y-0 flex w-[calc((100vw-71.5rem)/2+2rem)] items-center justify-center px-4";

/**
 * Wide screens leave a gutter on both sides of the 1144 px column. The left
 * rail is a pencil ruler that jumps between sections; the right one holds a
 * sticky note for the current section and a small installment grid that
 * fills as the page is read. Below 1480 px there is no room, so both hide.
 */
export default function LandingRails() {
  const language = useLanguage();
  const content = railsContent[language];
  const rootRef = useRef<HTMLDivElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<RailSection>(railSections[0]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      // Which section owns the middle of the screen. Triggers made here are
      // reverted with the useGSAP context.
      railSections.forEach((id) => {
        const section = document.getElementById(id);
        if (!section) return;
        ScrollTrigger.create({
          trigger: section,
          start: "top center",
          end: "bottom center",
          onToggle: (self) => self.isActive && setActive(id),
        });
      });

      // Reading progress drives the pencil and the grid. Scrub maps scroll
      // position to state, so it also runs under reduced motion.
      const cells = gsap.utils.toArray<HTMLElement>("[data-rail-cell]", root);
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          root.style.setProperty("--rail-progress", self.progress.toFixed(4));
          const filled = Math.round(self.progress * gridCells);
          cells.forEach((cell, index) =>
            cell.toggleAttribute("data-on", index < filled),
          );
        },
      });

      // Step aside for the footer, which spans the full width.
      const footer = document.querySelector("footer");
      if (footer) {
        ScrollTrigger.create({
          trigger: footer,
          start: "top bottom",
          onToggle: (self) =>
            root.toggleAttribute("data-hidden", self.isActive),
        });
      }
    },
    { scope: rootRef },
  );

  // A new note is slapped on whenever the section changes.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from(noteRef.current, {
          rotation: -9,
          y: 14,
          autoAlpha: 0,
          duration: motionDuration.settle,
          ease: motionEase.drop,
        });
      });
      return () => media.revert();
    },
    { dependencies: [active], revertOnUpdate: true },
  );

  const activeIndex = railSections.indexOf(active);

  return (
    <div
      ref={rootRef}
      className="pointer-events-none fixed inset-0 z-10 hidden transition-opacity duration-300 data-hidden:opacity-0 data-hidden:**:pointer-events-none motion-reduce:transition-none min-[1480px]:block"
      style={{ "--rail-progress": 0 } as CSSProperties}
    >
      {/* Left: pencil ruler. */}
      <div className={`${gutterClass} left-0`}>
        <nav
          aria-label={content.navLabel}
          className="pointer-events-auto flex gap-3"
        >
          <div aria-hidden className="relative w-4 shrink-0">
            {/* Ruler ticks: one long mark per section, short ones between. */}
            <div className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 rounded-sm border-2 border-foreground bg-paper bg-[image:repeating-linear-gradient(to_bottom,var(--foreground)_0_1.5px,transparent_1.5px_10px)] bg-[length:45%_100%] bg-no-repeat" />
            {/* Pencil body grows with progress; its tip rides the end. */}
            <div className="absolute top-0 left-1/2 h-full w-3 origin-top -translate-x-1/2 scale-y-(--rail-progress) rounded-t-sm border-2 border-foreground bg-accent" />
            <svg
              viewBox="0 0 16 20"
              className="absolute left-1/2 size-4 -translate-x-1/2 text-foreground"
              style={{ top: "calc(var(--rail-progress) * 100% - 2px)" }}
            >
              <path
                d="M2 1h12L8 18Z"
                fill="var(--paper)"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M6 12h4L8 18Z" fill="currentColor" />
            </svg>
          </div>
          <ol className="grid gap-5 py-1">
            {railSections.map((id, index) => {
              const isActive = id === active;
              return (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={isActive ? "location" : undefined}
                    className="group flex min-h-6 items-center gap-2 rounded-sm text-xs font-bold whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current]:text-foreground"
                  >
                    <span
                      aria-hidden
                      className={`grid size-5 place-items-center rounded-full border-2 border-foreground text-[0.625rem] tabular-nums transition-[background-color,transform] duration-200 motion-reduce:transition-none ${
                        isActive
                          ? "scale-110 bg-accent text-(--midnight-mirage)"
                          : index < activeIndex
                            ? "bg-foreground text-background"
                            : "bg-paper"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className="group-aria-[current]:underline group-aria-[current]:decoration-accent group-aria-[current]:decoration-[3px] group-aria-[current]:underline-offset-4">
                      {content.labels[id]}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      {/* Right: sticky note and installment grid. Decorative copy of facts said elsewhere. */}
      <div className={`${gutterClass} right-0`}>
        <aside aria-hidden className="grid w-full max-w-46 gap-6">
          <div className="relative">
            <SparkleSticker className="absolute -top-5 -right-3 z-10 w-8 rotate-12" />
            <div
              ref={noteRef}
              className="relative rotate-2 border-2 border-(--midnight-mirage) bg-(--first-colors-of-spring) p-3.5 text-(--midnight-mirage) shadow-[4px_4px_0_var(--foreground)]"
            >
              {/* Tape strip. */}
              <span className="absolute -top-2.5 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-3 border border-(--midnight-mirage)/40 bg-(--praxeti-white)/70" />
              <p className="text-[0.6875rem] font-extrabold tracking-wide uppercase">
                {content.noteTitle} · {activeIndex + 1}/{railSections.length}
              </p>
              <p className="mt-1.5 text-[0.8125rem] leading-snug font-semibold">
                {content.tips[active]}
              </p>
            </div>
          </div>

          <div className="-rotate-1 rounded-md border-2 border-foreground bg-paper p-3 shadow-control">
            <p className="text-xs font-extrabold">{content.gridTitle}</p>
            <div className="mt-2 grid grid-cols-7 gap-0.75">
              {Array.from({ length: gridCells }, (_, index) => (
                <span
                  key={index}
                  data-rail-cell
                  className="aspect-square rounded-[3px] border-[1.5px] border-dashed border-input transition-colors duration-200 motion-reduce:transition-none data-on:border-solid data-on:border-foreground data-on:bg-comfortable data-on:nth-[7n]:bg-busy"
                />
              ))}
            </div>
            <p className="mt-2 text-[0.6875rem] leading-snug text-muted-foreground">
              {content.gridCaption}
            </p>
          </div>

          <div className="relative h-16">
            <SmileDoodle className="absolute top-0 left-1 w-12 -rotate-6 text-foreground" />
            <HeartSticker className="absolute top-3 right-6 w-9 rotate-12" />
            <BurstSticker className="absolute -top-1 right-0 w-6 -rotate-6" />
          </div>
        </aside>
      </div>
    </div>
  );
}
