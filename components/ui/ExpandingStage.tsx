"use client";

import type { ReactNode } from "react";
import ScrollExpand from "@/components/ScrollExpand";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { motionQuery } from "@/lib/motion";
import "./ExpandingStage.css";

const stageFrame = {
  wide: { width: 46, height: 56, scroll: 0.9, hold: 0.25 },
  narrow: { width: 80, height: 48, scroll: 0.7, hold: 0.2 },
} as const;

const stageTurnDeg = -3;
const stageRadiusPx = 12;
const stageMediaZoom = 1.2;
const stageSmoothing = 0.08;
const stageBackdropShare = 0.92;

interface ExpandingStageProps {
  media: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function ExpandingStage({
  media,
  children,
  className,
}: ExpandingStageProps) {
  const reducedMotion = useReducedMotion();
  const frame = useMediaQuery(motionQuery.narrow)
    ? stageFrame.narrow
    : stageFrame.wide;

  return (
    <ScrollExpand
      className={["expanding-stage", className].filter(Boolean).join(" ")}
      media={media}
      useWindowScroll
      enabled={!reducedMotion}
      startWidth={frame.width}
      startHeight={frame.height}
      startTurn={stageTurnDeg}
      startRadius={stageRadiusPx}
      endRadius={0}
      mediaZoom={stageMediaZoom}
      scrollDistance={reducedMotion ? 0 : frame.scroll}
      holdDistance={reducedMotion ? 0 : frame.hold}
      smoothing={stageSmoothing}
      overlayScrim={stageBackdropShare}
    >
      {children}
    </ScrollExpand>
  );
}
