"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PiBellBold } from "react-icons/pi";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/lib/preferences";
import { groupTabRoute, routes } from "@/lib/routes";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { fetchNotifications, readNotifications } from "../actions";
import { socialContent } from "../content";
import type { NotificationEntry, NotificationFeed } from "../server/queries";
import { formatStamp } from "./shared";

const pollMs = 60_000;

function targetOf(item: NotificationEntry): string {
  const group = item.groupId;
  switch (item.kind) {
    case "member_joined":
      return group ? groupTabRoute(group, "members") : routes.social;
    case "chat":
    case "announcement":
    case "progress":
      return group ? groupTabRoute(group, "chat") : routes.social;
    case "streak":
      return group ? groupTabRoute(group, "streak") : routes.social;
    case "group_task":
      return group ? groupTabRoute(group, "tasks") : routes.social;
    case "nudge":
      return routes.dashboard;
    default:
      return routes.social;
  }
}

/**
 * The bell in the header. New notifications arrive through Realtime (RLS
 * limits them to the recipient), with a slow poll as a fallback. A new
 * invitation, request or nudge also refreshes the page under it.
 */
export default function NotificationBell() {
  const language = useLanguage();
  const content = socialContent[language].notifications;
  const router = useRouter();
  const [feed, setFeed] = useState<NotificationFeed | null>(null);
  const [hidden, setHidden] = useState(false);
  const [live, setLive] = useState(false);

  const load = useCallback(
    () =>
      fetchNotifications().then((result) => {
        if (result.ok && result.data) setFeed(result.data);
        // Before the collaboration migration there is nothing to show.
        else if (!result.ok && result.code === "unavailable") setHidden(true);
      }),
    [],
  );

  useEffect(() => {
    void load();
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel("my-notifications")
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, (payload) => {
        void load();
        const kind = (payload.new as { kind?: string } | null)?.kind;
        if (payload.eventType === "INSERT" && kind && kind !== "chat") router.refresh();
      })
      .subscribe((status) => setLive(status === "SUBSCRIBED"));
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [load, router]);

  useEffect(() => {
    if (live) return;
    const timer = window.setInterval(() => void load(), pollMs);
    return () => window.clearInterval(timer);
  }, [live, load]);

  if (hidden) return null;
  const unread = feed?.unread ?? 0;

  function open(item: NotificationEntry) {
    if (!item.read) {
      setFeed((current) =>
        current
          ? { unread: Math.max(0, current.unread - 1), items: current.items.map((entry) => (entry.id === item.id ? { ...entry, read: true } : entry)) }
          : current,
      );
      void readNotifications({ ids: [item.id] });
    }
    router.push(targetOf(item));
  }

  function markAll() {
    setFeed((current) => (current ? { unread: 0, items: current.items.map((entry) => ({ ...entry, read: true })) } : current));
    void readNotifications({});
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="relative inline-grid size-11 place-items-center rounded-sm border-2 border-foreground bg-surface hover:bg-accent"
        aria-label={content.open(unread)}
      >
        <PiBellBold aria-hidden className="size-5" />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute -top-1.5 -right-1.5 grid min-w-5 place-items-center rounded-full border-2 border-foreground bg-secondary px-1 text-[0.6875rem] font-extrabold tabular-nums"
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(22rem,calc(100vw-1rem))] p-0">
        <div className="flex items-center justify-between gap-2 px-3 py-2">
          <DropdownMenuLabel className="p-0 text-sm font-extrabold">{content.title}</DropdownMenuLabel>
          {unread > 0 && (
            <button type="button" onClick={markAll} className="min-h-9 text-xs font-extrabold underline underline-offset-4">
              {content.markAll}
            </button>
          )}
        </div>
        <DropdownMenuSeparator className="m-0" />
        <div className="max-h-[60vh] overflow-y-auto">
          {!feed ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">{socialContent[language].states.loading}</p>
          ) : feed.items.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">{content.empty}</p>
          ) : (
            feed.items.map((item) => {
              const count = typeof item.payload.count === "number" ? item.payload.count : 1;
              const preview = typeof item.payload.preview === "string" ? item.payload.preview : "";
              const text = content.kinds[item.kind](
                item.actor?.displayName ?? socialContent[language].someone,
                item.groupName,
                { count, preview, event: typeof item.payload.event === "string" ? item.payload.event : "", title: typeof item.payload.title === "string" ? item.payload.title : "", part: typeof item.payload.part === "string" ? item.payload.part : "" },
              );
              return (
                <DropdownMenuItem
                  key={item.id}
                  onSelect={() => open(item)}
                  className={cn("grid cursor-pointer gap-0.5 rounded-none px-3 py-2.5", !item.read && "bg-secondary/35")}
                >
                  <span className={cn("text-sm", !item.read && "font-bold")}>{text}</span>
                  <span className="text-xs text-muted-foreground">{formatStamp(item.createdAt, language)}</span>
                </DropdownMenuItem>
              );
            })
          )}
        </div>
        <DropdownMenuSeparator className="m-0" />
        <Link href={`${routes.settings}#notifications`} className="block px-3 py-2.5 text-xs font-extrabold underline underline-offset-4">
          {content.seeSettings}
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
