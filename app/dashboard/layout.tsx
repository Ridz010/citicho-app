import type { CSSProperties } from "react";
import { Suspense } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { NavUserSkeleton } from "@/components/nav-user";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import AccountSlot from "@/features/planner/components/AccountSlot";
import { DeadlineComposerProvider } from "@/features/planner/components/DeadlineComposer";
import "@/features/planner/components/planner.css";
import "@/features/planner/components/progress.css";

/**
 * App shell. Everything here is static except the account slot, which reads
 * the session behind its own Suspense boundary (required by Cache
 * Components, and it keeps the navigation instant).
 */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 68)",
        } as CSSProperties
      }
    >
      <DeadlineComposerProvider>
        <AppSidebar
          account={
            <Suspense fallback={<NavUserSkeleton />}>
              <AccountSlot />
            </Suspense>
          }
        />
        <SidebarInset className="bg-background">
          <SiteHeader />
          {children}
        </SidebarInset>
      </DeadlineComposerProvider>
      <Toaster position="bottom-right" />
    </SidebarProvider>
  );
}
