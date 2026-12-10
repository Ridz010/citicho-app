"use client";

import type { ReactNode } from "react";
import AnimatedContent, {
  type AnimatedContentProps,
} from "@/components/AnimatedContent";
import {
  entranceDistance,
  entranceTurnDeg,
  motionDuration,
  motionEase,
} from "@/lib/motion";

export type EntranceStyle =
  "laid" | "fromStart" | "fromEnd" | "dropped" | "rise";

const entranceStyles: Record<EntranceStyle, Partial<AnimatedContentProps>> = {
  laid: {
    distance: entranceDistance.near,
    rotate: entranceTurnDeg.paper,
    ease: motionEase.drop,
  },
  fromStart: {
    direction: "horizontal",
    reverse: true,
    distance: entranceDistance.far,
    ease: motionEase.settle,
  },
  fromEnd: {
    direction: "horizontal",
    distance: entranceDistance.far,
    ease: motionEase.settle,
  },
  dropped: {
    distance: entranceDistance.far,
    reverse: true,
    rotate: entranceTurnDeg.sticker,
    ease: motionEase.drop,
  },
  rise: {
    distance: entranceDistance.far,
    ease: motionEase.settle,
  },
};

const entranceThreshold = 0.15;

interface ScrollEntranceProps {
  entrance: EntranceStyle;
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
}

export default function ScrollEntrance({
  entrance,
  children,
  className,
  delay,
  stagger,
}: ScrollEntranceProps) {
  return (
    <AnimatedContent
      {...entranceStyles[entrance]}
      duration={motionDuration.entrance}
      threshold={entranceThreshold}
      delay={delay}
      stagger={stagger}
      className={className}
    >
      {children}
    </AnimatedContent>
  );
}
