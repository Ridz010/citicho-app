import "server-only";
import type { createSupabaseServerClient } from "@/lib/supabase/server";
import { assistantLimits, type AssistantFeature } from "../domain";

type Client = Awaited<ReturnType<typeof createSupabaseServerClient>>;

const windowMs = 60 * 60 * 1000;

/**
 * Records one assistant request and refuses it once the user has made
 * `requestsPerHour` in the last hour. The row is written before the model is
 * called, so failed calls count too and the limit cannot be dodged by
 * making requests fail.
 */
export async function reserveAssistantRequest(
  client: Client,
  userId: string,
  feature: AssistantFeature,
): Promise<"ok" | "rate_limited" | "unavailable"> {
  const since = new Date(Date.now() - windowMs).toISOString();
  const { count, error } = await client
    .from("ai_requests")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", since);
  if (error) return "unavailable";
  if ((count ?? 0) >= assistantLimits.requestsPerHour) return "rate_limited";

  const { error: insertError } = await client
    .from("ai_requests")
    .insert({ feature });
  return insertError ? "unavailable" : "ok";
}
