"use client";

import Link from "next/link";
import {
  PiCaretUpDownBold,
  PiHouseLineBold,
  PiSignOutBold,
  PiSlidersHorizontalBold,
} from "react-icons/pi";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { signOut } from "@/features/auth/actions";
import { plannerContent } from "@/features/planner/content";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";

/** Initials stand in for a profile photo: CitiCho never asks for one. */
function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts.at(-1)![0] : name.slice(0, 2);
  return letters.toUpperCase() || "C";
}

export function NavUser({ name, email }: { name: string; email: string }) {
  const content = plannerContent[useLanguage()].nav;
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="min-h-12 rounded-sm border-2 border-foreground bg-surface data-[state=open]:bg-accent data-[state=open]:text-accent-foreground"
              aria-label={content.account}
            >
              <Avatar className="size-8 rounded-sm border-2 border-foreground">
                <AvatarFallback className="rounded-none bg-primary text-xs font-extrabold text-primary-foreground">
                  {initialsOf(name)}
                </AvatarFallback>
              </Avatar>
              <span className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-bold">{name}</span>
                <span className="truncate text-xs text-muted-foreground">{email}</span>
              </span>
              <PiCaretUpDownBold aria-hidden className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-56 rounded-md border-2 border-foreground bg-paper shadow-[3px_3px_0_var(--foreground)]"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={6}
          >
            <DropdownMenuLabel className="truncate text-xs font-semibold text-muted-foreground">
              {email}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="min-h-11">
              <Link href={routes.settings} onClick={() => setOpenMobile(false)}>
                <PiSlidersHorizontalBold aria-hidden />
                {content.settings}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="min-h-11">
              <Link href={routes.home}>
                <PiHouseLineBold aria-hidden />
                {content.landing}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <form action={signOut}>
              <DropdownMenuItem asChild className="min-h-11 w-full font-bold">
                <button type="submit">
                  <PiSignOutBold aria-hidden />
                  {content.signOut}
                </button>
              </DropdownMenuItem>
            </form>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

export function NavUserSkeleton() {
  return (
    <div className="flex min-h-12 items-center gap-2 rounded-sm border-2 border-dashed border-input p-2" aria-hidden>
      <span className="skeleton-cell size-8" />
      <span className="grid flex-1 gap-1.5">
        <span className="skeleton-cell h-3 w-24" />
        <span className="skeleton-cell h-2.5 w-32" />
      </span>
    </div>
  );
}
