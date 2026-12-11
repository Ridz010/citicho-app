"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { Draggable } from "gsap/Draggable";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(
  ScrollTrigger,
  Flip,
  Draggable,
  DrawSVGPlugin,
  MotionPathPlugin,
  SplitText,
  useGSAP,
);

export {
  gsap,
  ScrollTrigger,
  Flip,
  Draggable,
  DrawSVGPlugin,
  MotionPathPlugin,
  SplitText,
  useGSAP,
};
