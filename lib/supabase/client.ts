"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "./config";
import type { Database } from "./database.types";

let browserClient: ReturnType<typeof createBrowserClient<Database>> | null = null;

/**
 * Browser client, used only to listen to Realtime (chat, reactions,
 * notifications). It carries the visitor's session, so Realtime applies the
 * same Row Level Security as every query: a member hears only their groups.
 * Every write still goes through a Server Action.
 */
export function getSupabaseBrowserClient() {
  if (!browserClient) {
    const { url, publishableKey } = getSupabasePublicConfig();
    browserClient = createBrowserClient<Database>(url, publishableKey);
  }
  return browserClient;
}
