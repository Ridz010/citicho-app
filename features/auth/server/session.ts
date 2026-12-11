import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { routes } from "@/lib/routes";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isDemoEmail } from "../domain";

export interface SessionUser {
  id: string;
  email: string;
  isDemo: boolean;
}

/**
 * Data Access Layer entry point: the only place that turns the session
 * cookie into a user. `getClaims()` verifies the JWT signature, so a forged
 * cookie never becomes a user. Cached per request.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;

  const email = typeof claims.email === "string" ? claims.email : "";
  return { id: claims.sub, email, isDemo: isDemoEmail(email) };
});

/** For pages and actions that need a user: sends everyone else to login. */
export async function requireSessionUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(routes.login);
  return user;
}
