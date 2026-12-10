"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { NavMain } from "@/components/nav-main";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from "@/components/ui/sidebar";
import { plannerContent } from "@/features/planner/content";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";

/**
 * The sidebar is a sheet of paper pinned to the left edge. `account` is a
 * server-rendered slot so the user's name streams in without blocking the
 * navigation.
 */
export function AppSidebar({ account }: { account: ReactNode }) {
  const content = plannerContent[useLanguage()].nav;

  return (
    <Sidebar collapsible="offcanvas" mobileTitle={content.label}>
      <SidebarHeader className="px-4 pt-4 pb-2">
        <Link
          href={routes.dashboard}
          className="app-brand inline-flex min-h-11 w-fit items-center rounded-sm"
          aria-label={`CitiCho · ${content.today}`}
        >
          <Image src="/citicho-logo.svg" alt="" width={108} height={36} />
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-2">
        <NavMain />
      </SidebarContent>
      <SidebarFooter className="p-3">{account}</SidebarFooter>
    </Sidebar>
  );
}
