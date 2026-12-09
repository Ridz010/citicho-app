"use client";

import { useEffect, useRef, type RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionQuery } from "@/lib/motion";

const hiddenOffsetPercent = -120;
const revealZonePx = 120;

export function useHideOnScroll(
  targetRef: RefObject<HTMLElement | null>,
  keepVisible: boolean,
) {
  const keepVisibleRef = useRef(keepVisible);
  const revealRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    keepVisibleRef.current = keepVisible;
    if (keepVisible) revealRef.current();
  }, [keepVisible]);

  useGSAP(
    () => {
      const target = targetRef.current;
      if (!target) return;
      const media = gsap.matchMedia();

      media.add(motionQuery.full, () => {
        const moveTo = gsap.quickTo(target, "yPercent", {
          duration: motionDuration.settle,
          ease: motionEase.settle,
        });
        const reveal = () => moveTo(0);
        revealRef.current = reveal;

        const trigger = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            const scrollingDown = self.direction === 1;
            const pastRevealZone = self.scroll() > revealZonePx;
            const focusInside = target.contains(document.activeElement);
            const shouldHide =
              scrollingDown &&
              pastRevealZone &&
              !focusInside &&
              !keepVisibleRef.current;
            moveTo(shouldHide ? hiddenOffsetPercent : 0);
          },
        });

        target.addEventListener("focusin", reveal);
        return () => {
          target.removeEventListener("focusin", reveal);
          trigger.kill();
          revealRef.current = () => undefined;
        };
      });

      return () => media.revert();
    },
    { scope: targetRef },
  );
}
