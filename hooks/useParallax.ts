"use client";

import type { RefObject } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  motionEase,
  motionQuery,
  parallaxDepthPx,
  parallaxNarrowShare,
  scrollScrub,
} from "@/lib/motion";

export type ParallaxDepth = keyof typeof parallaxDepthPx;

const depthSelector = "[data-depth]";

function isParallaxDepth(value: string | undefined): value is ParallaxDepth {
  return value !== undefined && value in parallaxDepthPx;
}

export function useParallax(
  scopeRef: RefObject<HTMLElement | null>,
  dependencies: unknown[] = [],
) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        { full: motionQuery.full, narrow: motionQuery.narrow },
        (context) => {
          const { full, narrow } = context.conditions ?? {};
          if (!full) return;
          const share = narrow ? parallaxNarrowShare : 1;
          gsap.utils
            .toArray<HTMLElement>(depthSelector, scopeRef.current)
            .forEach((layer) => {
              const depth = layer.dataset.depth;
              if (!isParallaxDepth(depth)) return;
              const travel = parallaxDepthPx[depth] * share;
              gsap.fromTo(
                layer,
                { y: travel },
                {
                  y: -travel,
                  ease: motionEase.linear,
                  scrollTrigger: {
                    trigger: layer,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: scrollScrub.lag,
                  },
                },
              );
            });
        },
      );
      return () => media.revert();
    },
    { scope: scopeRef, dependencies, revertOnUpdate: true },
  );
}
