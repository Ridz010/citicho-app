"use client";

import { usePathname } from "next/navigation";
import PreferenceButtons from "@/components/PreferenceButtons";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { plannerContent } from "@/features/planner/content";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";

const sectionByPath: Record<
  string,
  "today" | "deadlines" | "schedule" | "stats" | "assistant" | "guide" | "settings"
> = {
  [routes.dashboard]: "today",
  [routes.deadlines]: "deadlines",
  [routes.schedule]: "schedule",
  [routes.stats]: "stats",
  [routes.assistant]: "assistant",
  [routes.guide]: "guide",
  [routes.settings]: "settings",
};

export function SiteHeader() {
  const content = plannerContent[useLanguage()].nav;
  const section = sectionByPath[usePathname()] ?? "today";

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b-2 border-foreground bg-background px-2 sm:px-4">
      <SidebarTrigger label={content.toggleSidebar} />
      <p className="text-sm font-bold">
        <span className="text-muted-foreground">CitiCho / </span>
        {content[section]}
      </p>
      <PreferenceButtons className="ml-auto" />
    </header>
  );
}
