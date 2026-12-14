"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import PreferenceButtons from "@/components/PreferenceButtons";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { plannerContent } from "@/features/planner/content";
import NotificationBell from "@/features/social/components/NotificationBell";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";

type Section = "today" | "deadlines" | "schedule" | "stats" | "social" | "wrapped" | "assistant" | "guide" | "settings";

const sectionByPath: Record<string, Section> = {
  [routes.deadlines]: "deadlines",
  [routes.schedule]: "schedule",
  [routes.stats]: "stats",
  [routes.social]: "social",
  [routes.wrapped]: "wrapped",
  [routes.assistant]: "assistant",
  [routes.guide]: "guide",
  [routes.settings]: "settings",
};

/** The longest matching prefix, so a task's focus page reads "Tugas". */
function sectionOf(pathname: string): Section {
  const match = Object.keys(sectionByPath).find(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
  return match ? sectionByPath[match] : "today";
}

function Crumb() {
  const content = plannerContent[useLanguage()].nav;
  return <>{content[sectionOf(usePathname())]}</>;
}

export function SiteHeader() {
  const content = plannerContent[useLanguage()].nav;

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b-2 border-foreground bg-background px-2 sm:px-4">
      <SidebarTrigger label={content.toggleSidebar} />
      <p className="text-sm font-bold">
        <span className="text-muted-foreground">CitiCho / </span>
        {/* Under a dynamic route (a task id) the pathname is only known per request. */}
        <Suspense fallback={null}>
          <Crumb />
        </Suspense>
      </p>
      <div className="ml-auto flex items-center gap-2">
        <NotificationBell />
        <PreferenceButtons />
      </div>
    </header>
  );
}
