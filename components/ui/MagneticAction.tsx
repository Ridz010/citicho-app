"use client";

import type { ReactNode } from "react";
import Magnet from "@/components/Magnet";

/*
 * React Bits Magnet tuned for the landing CTAs: the button leans a few pixels
 * toward a nearby mouse pointer. Touch input and reduced motion leave it still.
 */
export default function MagneticAction({
  children,
  disabled = false,
}: {
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <Magnet
      padding={70}
      magnetStrength={5}
      maxOffset={10}
      tilt={4}
      scale={1.03}
      disabled={disabled}
    >
      {children}
    </Magnet>
  );
}
