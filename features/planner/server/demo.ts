import "server-only";
import { demoAccounts, type DemoKey } from "@/features/auth/domain";
import { ensureDemoWorld } from "@/features/social/server/demo-world";
import type { Language } from "@/lib/preferences";
import type { createSupabaseServerClient } from "@/lib/supabase/server";
import { hasPlannerData } from "./repository";

type Client = Awaited<ReturnType<typeof createSupabaseServerClient>>;

export function demoKeyFor(email: string): DemoKey {
  return demoAccounts.find((account) => account.email === email.toLowerCase())?.key ?? "alya";
}

/**
 * Fills the demo accounts with their starting data. With `onlyIfEmpty`, an
 * account that already has deadlines is left alone, so a visitor signing in
 * does not wipe what another visitor is trying out; the shared demo world
 * (friends, group, chat) is only created when it is missing. Without it,
 * the caller's planner and the shared demo world start over.
 */
export async function seedDemoData(
  client: Client,
  userId: string,
  language: Language,
  options: { onlyIfEmpty: boolean; account: DemoKey },
): Promise<void> {
  const reset = !options.onlyIfEmpty || !(await hasPlannerData(client, userId));
  try {
    await ensureDemoWorld(language, { reset, caller: options.account });
  } catch (error) {
    // Before the collaboration migration runs, the social tables are missing:
    // the planner part of the demo still has to work.
    if (!isMissingTable(error)) throw error;
  }
}

function isMissingTable(error: unknown): boolean {
  const code = (error as { code?: string } | null)?.code;
  return code === "42P01" || code === "PGRST205" || code === "PGRST202";
}
