import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { getSupabasePublicConfig } from "./config";
import type { Database } from "./database.types";

/**
 * Supabase client bound to the visitor's session cookie. Every query runs as
 * that user, so Row Level Security decides what it can read and write.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  // Supabase reads the clock to check token expiry: that read belongs to the request, not the static shell.
  await io();
  const { url, publishableKey } = getSupabasePublicConfig();

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot write cookies. The proxy refreshes the
          // session on the next request, so this write can be skipped safely.
        }
      },
    },
  });
}
