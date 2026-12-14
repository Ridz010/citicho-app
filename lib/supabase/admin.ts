import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "./config";
import type { Database } from "./database.types";

/**
 * Service-role client. It bypasses Row Level Security, so it is used for two
 * jobs only, both on the server:
 * - creating, seeding and resetting the demo accounts;
 * - reading the workload inputs (due dates, estimates, difficulty, free time;
 *   never titles or notes) of group members who chose to share their
 *   workload, after the caller's membership was checked with their own
 *   session (features/social/server/workload.ts). Only the shared summary
 *   leaves the server.
 */
export function createSupabaseAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY belum diisi. Akun demo memerlukannya.",
    );
  }

  return createClient<Database>(getSupabasePublicConfig().url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
