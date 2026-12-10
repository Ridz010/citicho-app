"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { IconType } from "react-icons";
import {
  PiBookOpenTextBold,
  PiCalendarCheckBold,
  PiChartBarBold,
  PiChatsCircleBold,
  PiFlagPennantBold,
  PiSlidersHorizontalBold,
  PiSquaresFourBold,
} from "react-icons/pi";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { plannerContent } from "@/features/planner/content";
import { AddDeadlineButton } from "@/features/planner/components/DeadlineComposer";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";

type NavKey = "today" | "deadlines" | "schedule" | "stats" | "assistant" | "guide" | "settings";

/**
 * Icon choices: a checked calendar for today's plan, a pennant for deadlines
 * (the flag on the landing planner), a grid of cells for the slot schedule,
 * bars for the weekly statistics, speech bubbles for the consultation, an
 * open book for the guide, and sliders for capacity settings.
 */
const items: { key: NavKey; href: string; icon: IconType }[] = [
  { key: "today", href: routes.dashboard, icon: PiCalendarCheckBold },
  { key: "deadlines", href: routes.deadlines, icon: PiFlagPennantBold },
  { key: "schedule", href: routes.schedule, icon: PiSquaresFourBold },
  { key: "stats", href: routes.stats, icon: PiChartBarBold },
  { key: "assistant", href: routes.assistant, icon: PiChatsCircleBold },
  { key: "guide", href: routes.guide, icon: PiBookOpenTextBold },
  { key: "settings", href: routes.settings, icon: PiSlidersHorizontalBold },
];

export function NavMain() {
  const content = plannerContent[useLanguage()].nav;
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-4">
        <AddDeadlineButton className="w-full" />
        <nav aria-label={content.label}>
          <SidebarMenu className="gap-1.5">
            {items.map(({ key, href, icon: Icon }) => {
              const active = pathname === href;
              return (
                <SidebarMenuItem key={key}>
                  <SidebarMenuButton
                    asChild
                    isActive={active}
                    className="app-nav-link h-11 rounded-sm border-2 border-transparent px-3"
                  >
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpenMobile(false)}
                    >
                      <Icon aria-hidden className="size-5" />
                      <span className="flex-1">{content[key]}</span>
                      <span className="nav-cell" aria-hidden />
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </nav>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
