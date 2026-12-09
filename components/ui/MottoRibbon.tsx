"use client";

import { useState } from "react";
import { PiPauseBold, PiPlayBold } from "react-icons/pi";
import CurvedLoop from "@/components/CurvedLoop";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "./MottoRibbon.css";

interface MottoRibbonProps {
  text: string;
  pauseLabel: string;
  playLabel: string;
  className?: string;
}

const ribbonSpeed = 0.9;
const ribbonCurve = 220;
const ribbonFontSize = 92;
const ribbonEdgeFade = 0.1;
const ribbonScrollBoost = 0.5;

export default function MottoRibbon({
  text,
  pauseLabel,
  playLabel,
  className,
}: MottoRibbonProps) {
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);

  return (
    <div className={["motto-ribbon", className].filter(Boolean).join(" ")}>
      <CurvedLoop
        marqueeText={text}
        className="motto-ribbon-text"
        shape="arc"
        speed={ribbonSpeed}
        curveAmount={ribbonCurve}
        fontSize={ribbonFontSize}
        fontWeight={400}
        color="var(--primary)"
        separator="/"
        separatorColor="var(--foreground)"
        edgeFade={ribbonEdgeFade}
        scrollBoost={ribbonScrollBoost}
        interactive={false}
        pauseOnHover
        paused={paused}
      />
      {!reducedMotion && (
        <button
          type="button"
          className="motto-ribbon-toggle"
          aria-pressed={paused}
          aria-label={paused ? playLabel : pauseLabel}
          onClick={() => setPaused((current) => !current)}
        >
          {paused ? <PiPlayBold aria-hidden /> : <PiPauseBold aria-hidden />}
        </button>
      )}
    </div>
  );
}
