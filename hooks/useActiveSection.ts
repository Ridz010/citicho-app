"use client";

import { useEffect, useState } from "react";

const readingBandMargin = "-40% 0px -55% 0px";

export function useActiveSection(sectionIds: readonly string[]) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: readingBandMargin },
    );
    sectionIds
      .map((id) => document.getElementById(id))
      .forEach((section) => section && observer.observe(section));
    return () => observer.disconnect();
  }, [sectionIds]);

  return activeId;
}
