"use client";

import Link from "next/link";
import { useRef } from "react";
import { PiCheckCircleBold } from "react-icons/pi";
import { MarkerStroke } from "@/components/ui/InkMarks";
import { Button } from "@/components/ui/button";
import { useSignedIn } from "@/features/auth/components/SessionHint";
import { gsap, useGSAP } from "@/lib/gsap";
import { entranceDistance, motionDuration, motionEase, motionQuery, scrollStart } from "@/lib/motion";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import DemoSignIn from "../components/DemoSignIn";
import StickerField from "../components/StickerField";
import { closingContent } from "../content/closing";

/*
 * The last call to action before the footer: a dark card covered in
 * stickers, like the back of a notebook. Signed-in visitors get a way back
 * to their dashboard instead of the demo button.
 */
export default function ClosingSection() {
  const language = useLanguage();
  const content = closingContent[language];
  const signedIn = useSignedIn();
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: rootRef.current, start: scrollStart.enter, once: true } })
          .from("[data-closing-card]", {
            y: entranceDistance.far,
            rotation: -2,
            autoAlpha: 0,
            duration: motionDuration.entrance,
            ease: motionEase.settle,
          })
          .from("[data-closing-card] .marker-stroke path", { drawSVG: "0%", duration: motionDuration.shift }, "-=0.3")
          .from(
            "[data-closing-points] > li",
            { x: -entranceDistance.near, autoAlpha: 0, duration: motionDuration.settle, stagger: 0.08 },
            "<",
          );
      });
      return () => media.revert();
    },
    { scope: rootRef, dependencies: [language], revertOnUpdate: true },
  );

  return (
    <section ref={rootRef} className="relative py-[clamp(3rem,7vw,5rem)]" aria-labelledby="closing-title">
      <div
        data-closing-card
        className="relative grid justify-items-start gap-4 rounded-[22px] border-[2.5px] border-(--midnight-mirage) bg-(--midnight-mirage) p-[clamp(1.75rem,5vw,3.5rem)] text-(--praxeti-white) shadow-[8px_8px_0_var(--first-colors-of-spring)] [--sticker-ink:var(--praxeti-white)] dark:border-(--praxeti-white) dark:bg-[#0a2a4a]"
      >
        <StickerField
          items={[
            { kind: "sparkle", at: { top: "-1.75rem", right: "8%" }, size: 4.5, rotate: 12 },
            { kind: "burst", at: { bottom: "-1.5rem", right: "-0.5rem" }, size: 5, fill: "var(--mantis)", wide: true },
            { kind: "heart", at: { top: "38%", right: "4%" }, size: 3.25, rotate: -12, wide: true },
            { kind: "bulb", at: { bottom: "-2rem", left: "-1rem" }, size: 5.5, rotate: -8, wide: true },
          ]}
        />
        <p className="section-tag">{content.tag}</p>
        <h2
          id="closing-title"
          className="max-w-[18ch] font-heading text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.05] font-normal tracking-[-0.055em]"
        >
          {content.heading}{" "}
          <span className="title-emphasis text-(--first-colors-of-spring)!">
            {content.emphasis}
            <MarkerStroke />
          </span>
        </h2>
        <p className="max-w-[52ch] leading-relaxed text-(--praxeti-white)/80">{content.body}</p>
        <ul data-closing-points className="flex flex-wrap gap-2">
          {content.points.map((point) => (
            <li
              key={point}
              className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-(--praxeti-white) px-3 py-1.5 text-sm font-bold"
            >
              <PiCheckCircleBold aria-hidden className="text-(--mantis)" />
              {point}
            </li>
          ))}
        </ul>
        <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-4">
          {signedIn ? (
            <Button asChild variant="secondary" size="lg" className="min-h-11">
              <Link href={routes.dashboard}>{content.dashboardAction}</Link>
            </Button>
          ) : (
            <>
              <DemoSignIn label={content.demoAction} pendingLabel={content.demoPending} />
              <Link href={routes.signup} className="font-extrabold underline decoration-2 underline-offset-4">
                {content.signUpAction}
              </Link>
            </>
          )}
        </div>
        <p
          className="hidden -rotate-2 font-heading text-sm text-(--first-colors-of-spring) pointer-fine:motion-safe:block"
          aria-hidden
        >
          {content.stickerHint}
        </p>
      </div>
    </section>
  );
}
