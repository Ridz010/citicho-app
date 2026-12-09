"use client";

import { useEffect, useState, type RefObject } from "react";

export interface ThreadPath {
  d: string;
  width: number;
  height: number;
}

const emptyThread: ThreadPath = { d: "", width: 0, height: 0 };
const curveTension = 0.55;

function centerWithin(element: Element, container: DOMRect) {
  const box = element.getBoundingClientRect();
  return {
    x: box.left - container.left + box.width / 2,
    y: box.top - container.top + box.height / 2,
  };
}

function buildThread(container: HTMLElement, anchorSelector: string) {
  const bounds = container.getBoundingClientRect();
  const points = Array.from(container.querySelectorAll(anchorSelector)).map(
    (anchor) => centerWithin(anchor, bounds),
  );
  if (points.length < 2) return emptyThread;

  const segments = points.slice(1).map((point, index) => {
    const previous = points[index];
    const bend = (point.y - previous.y) * curveTension;
    return `C ${previous.x} ${previous.y + bend} ${point.x} ${point.y - bend} ${point.x} ${point.y}`;
  });

  return {
    d: `M ${points[0].x} ${points[0].y} ${segments.join(" ")}`,
    width: bounds.width,
    height: bounds.height,
  };
}

export function useThreadPath(
  containerRef: RefObject<HTMLElement | null>,
  anchorSelector: string,
) {
  const [thread, setThread] = useState<ThreadPath>(emptyThread);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(() =>
      setThread(buildThread(container, anchorSelector)),
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef, anchorSelector]);

  return thread;
}
