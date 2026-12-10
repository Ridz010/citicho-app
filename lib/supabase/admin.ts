import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "./config";
import type { Database } from "./database.types";

/**
 * Service-role client. It bypasses Row Level Security, so it is used for one
 * job only: creating and repairing the shared demo account. Never use it to
 * read or write a signed-in user's data.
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
