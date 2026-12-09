"use client";

import { useRef, type ReactNode } from "react";
import { useThreadPath } from "@/hooks/useThreadPath";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionEase, motionQuery, scrollStart } from "@/lib/motion";
import { PaperPlane } from "../illustrations/PaperPlane";
import { flightStopQuery, flightStopSelector } from "../model/flight";
import "./paper-plane-flight.css";

const takeoffStart = "top top";
const flightLag = 0.8;
const trailShare = 0.07;
const trailOpacity = 0.45;
const percent = 100;

export default function PaperPlaneFlight({
  children,
}: {
  children: ReactNode;
}) {
  const routeRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const flight = useThreadPath(routeRef, flightStopSelector);

  useGSAP(
    () => {
      const path = pathRef.current;
      const trail = trailRef.current;
      const plane = planeRef.current;
      const route = routeRef.current;
      if (!flight.d || !path || !trail || !plane || !route) return;

      const motionPath = {
        path,
        align: path,
        alignOrigin: [0.5, 0.5] as [number, number],
        autoRotate: true,
      };
      const media = gsap.matchMedia();

      media.add(motionQuery.full, () => {
        gsap.set(trail, { drawSVG: "0% 0%", opacity: trailOpacity });
        gsap.to(plane, {
          motionPath,
          ease: motionEase.linear,
          scrollTrigger: {
            trigger: route,
            start: takeoffStart,
            endTrigger: route.querySelector(flightStopQuery("land")),
            end: scrollStart.land,
            scrub: flightLag,
            onUpdate: ({ progress }) => {
              const tail = Math.max(0, progress - trailShare);
              gsap.set(trail, {
                drawSVG: `${tail * percent}% ${progress * percent}%`,
              });
            },
          },
        });
      });

      media.add(motionQuery.reduced, () => {
        gsap.set(plane, { motionPath: { ...motionPath, start: 1, end: 1 } });
      });

      return () => media.revert();
    },
    { scope: routeRef, dependencies: [flight.d], revertOnUpdate: true },
  );

  return (
    <div ref={routeRef} className="flight-route">
      {children}
      <svg
        className="flight-map"
        width={flight.width}
        height={flight.height}
        viewBox={`0 0 ${flight.width || 1} ${flight.height || 1}`}
        aria-hidden="true"
        focusable="false"
      >
        <path ref={pathRef} className="flight-path" d={flight.d} />
        <path ref={trailRef} className="flight-trail" d={flight.d} />
      </svg>
      <div ref={planeRef} className="flight-plane">
        <PaperPlane />
      </div>
    </div>
  );
}
