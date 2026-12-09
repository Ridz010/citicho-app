"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  motionDuration,
  motionEase,
  motionQuery,
  scrollStart,
} from "@/lib/motion";
import { wordmark, wordmarkGeometry } from "../model/wordmarkCells";

const glowReachCells = 3.2;
const glowLiftScale = 0.14;
const glowCoreBoost = 1.7;
const sweepRowShare = 0.5;
const sweepDurationSeconds = 1.6;

const cellCentres = wordmark.cells.map((cell) => ({
  x: cell.x + wordmarkGeometry.cellSize / 2,
  y: cell.y + wordmarkGeometry.cellSize / 2,
}));

interface CellWordmarkProps {
  label: string;
  className?: string;
}

export default function CellWordmark({ label, className }: CellWordmarkProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const svg = svgRef.current;
      if (!svg) return;
      const media = gsap.matchMedia();

      media.add(motionQuery.full, () => {
        const glows = gsap.utils.toArray<SVGRectElement>(".wordmark-glow", svg);
        const bodies = gsap.utils.toArray<SVGGElement>(".wordmark-body", svg);
        gsap.set([...bodies, ...glows], { transformOrigin: "50% 50%" });
        gsap.set(glows, { opacity: 1, scale: 0 });

        const followScale = (target: Element) => {
          const settings = {
            duration: motionDuration.settle,
            ease: motionEase.settle,
          };
          const setWidth = gsap.quickTo(target, "scaleX", settings);
          const setHeight = gsap.quickTo(target, "scaleY", settings);
          return (scale: number) => {
            setWidth(scale);
            setHeight(scale);
          };
        };
        const setGlow = glows.map(followScale);
        const setLift = bodies.map(followScale);
        const reach = glowReachCells * wordmarkGeometry.cellPitch;

        const lightAround = (x: number, y: number) => {
          cellCentres.forEach((centre, index) => {
            const distance = Math.hypot(centre.x - x, centre.y - y);
            const strength = gsap.utils.clamp(
              0,
              1,
              (1 - distance / reach) * glowCoreBoost,
            );
            setGlow[index](strength);
            setLift[index](1 + strength * glowLiftScale);
          });
        };

        const settle = () => {
          setGlow.forEach((set) => set(0));
          setLift.forEach((set) => set(1));
        };

        const sweepPointer = { x: -reach, y: wordmark.height * sweepRowShare };
        const sweep = gsap.to(sweepPointer, {
          x: wordmark.width + reach,
          duration: sweepDurationSeconds,
          ease: motionEase.linear,
          paused: true,
          onUpdate: () => lightAround(sweepPointer.x, sweepPointer.y),
          onComplete: settle,
          scrollTrigger: {
            trigger: svg,
            start: scrollStart.enter,
            once: true,
          },
        });

        const followPointer = (event: PointerEvent) => {
          sweep.kill();
          const bounds = svg.getBoundingClientRect();
          const unitsPerPixel = wordmark.width / bounds.width;
          lightAround(
            (event.clientX - bounds.left) * unitsPerPixel,
            (event.clientY - bounds.top) * unitsPerPixel,
          );
        };

        svg.addEventListener("pointermove", followPointer);
        svg.addEventListener("pointerdown", followPointer);
        svg.addEventListener("pointerleave", settle);
        svg.addEventListener("pointercancel", settle);
        svg.addEventListener("pointerup", settle);

        return () => {
          svg.removeEventListener("pointermove", followPointer);
          svg.removeEventListener("pointerdown", followPointer);
          svg.removeEventListener("pointerleave", settle);
          svg.removeEventListener("pointercancel", settle);
          svg.removeEventListener("pointerup", settle);
        };
      });

      return () => media.revert();
    },
    { scope: svgRef },
  );

  const { cellSize, cellRadius, escapedCellTurnDeg } = wordmarkGeometry;
  const escaped = wordmark.escapedCell;
  const escapedCentre = cellSize / 2;

  return (
    <svg
      ref={svgRef}
      className={className}
      viewBox={`0 0 ${wordmark.width} ${wordmark.height}`}
      role="img"
      aria-label={label}
    >
      {wordmark.cells.map((cell) => (
        <g key={cell.id} transform={`translate(${cell.x} ${cell.y})`}>
          <g className="wordmark-body">
            <rect
              className="wordmark-cell"
              width={cellSize}
              height={cellSize}
              rx={cellRadius}
            />
            <rect
              className="wordmark-glow"
              width={cellSize}
              height={cellSize}
              rx={cellRadius}
              opacity={0}
            />
          </g>
        </g>
      ))}
      <rect
        className="wordmark-escaped"
        x={escaped.x}
        y={escaped.y}
        width={cellSize}
        height={cellSize}
        rx={cellRadius}
        transform={`rotate(${escapedCellTurnDeg} ${escaped.x + escapedCentre} ${escaped.y + escapedCentre})`}
      />
    </svg>
  );
}
