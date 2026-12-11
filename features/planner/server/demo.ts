import "server-only";
import type { Language } from "@/lib/preferences";
import type { createSupabaseServerClient } from "@/lib/supabase/server";
import { todayIn } from "../domain/dates";
import { buildDemoSeed } from "../domain/demo-seed";
import { getProfile, hasPlannerData, replaceWithSeed } from "./repository";

type Client = Awaited<ReturnType<typeof createSupabaseServerClient>>;

/**
 * Fills the demo account with its starting data. With `onlyIfEmpty`, an
 * account that already has deadlines is left alone, so a visitor signing in
 * does not wipe what another visitor is trying out.
 */
export async function seedDemoData(
  client: Client,
  userId: string,
  language: Language,
  options: { onlyIfEmpty: boolean },
): Promise<void> {
  if (options.onlyIfEmpty && (await hasPlannerData(client, userId))) return;

  const profile = await getProfile(client, userId, "Demo");
  const seed = buildDemoSeed(todayIn(profile.timeZone), language);
  await replaceWithSeed(client, userId, seed);
}
