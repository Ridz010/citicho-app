"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PiArrowLeftBold } from "react-icons/pi";
import { DemoTape } from "@/features/planner/components/PlanSide";
import { useLanguage } from "@/lib/preferences";
import { circleRoute, groupTabRoute, groupTabs, routes, type GroupTab } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { socialContent } from "../content";
import { SharedFlame } from "./illustrations";
import { CircleChip, type ChipStatus } from "./shared";


/**
 * The top of every group page: back link, name, streak chip and the group
 * sub-navigation (Ringkasan, Tugas, Obrolan, Streak, Peta Beban, Anggota, Wrapped,
 * Pengaturan). Scrolls sideways on small screens.
 */
export default function GroupHeader({
  groupId,
  name,
  description,
  streak,
  status,
  isDemo,
}: {
  groupId: string;
  name: string;
  description: string;
  streak: number;
  status: ChipStatus;
  isDemo: boolean;
}) {
  const language = useLanguage();
  const content = socialContent[language];
  const pathname = usePathname();
  const base = circleRoute(groupId);
  const active: GroupTab =
    groupTabs.find((tab) => tab !== "overview" && pathname.startsWith(`${base}/${tab}`)) ?? "overview";

  return (
    <div className="grid gap-4">
      {isDemo && <DemoTape language={language} />}
      <Link href={routes.social} className="inline-flex min-h-11 w-fit items-center gap-2 text-sm font-extrabold">
        <PiArrowLeftBold aria-hidden />
        {content.group.back}
      </Link>
      <header className="flex flex-wrap items-center gap-4">
        <SharedFlame lit={streak > 0} className="h-14 w-auto shrink-0" />
        <div className="grid min-w-0 flex-1 gap-1">
          <h1 className="app-heading truncate">{name}</h1>
          {description && <p className="app-intro">{description}</p>}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-heading text-2xl tabular-nums">{streak}</span>
          <CircleChip status={status} language={language} />
        </div>
      </header>
      <nav aria-label={content.group.tabsLabel} className="-mx-2 overflow-x-auto px-2 pb-1">
        <ul className="flex min-w-max gap-2 border-b-2 border-foreground">
          {groupTabs.map((tab) => (
            <li key={tab}>
              <Link
                href={groupTabRoute(groupId, tab)}
                aria-current={active === tab ? "page" : undefined}
                className={cn(
                  "-mb-0.5 inline-flex min-h-11 items-center rounded-t-sm border-2 border-transparent px-3 text-sm font-extrabold",
                  active === tab ? "border-foreground border-b-background bg-background" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {content.group.tabs[tab]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
