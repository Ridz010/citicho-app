import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { demoAccounts } from "../domain";

const userSearchPageSize = 200;
const userSearchMaxPages = 10;

/**
 * Makes sure a demo account exists, is confirmed, and still has the public
 * password. Uses the service-role key, and only for the demo accounts.
 * Returns the account id.
 */
export async function ensureDemoAccount(account: (typeof demoAccounts)[number]): Promise<string> {
  const admin = createSupabaseAdminClient();

  const { data, error } = await admin.auth.admin.createUser({
    email: account.email,
    password: account.password,
    email_confirm: true,
    user_metadata: { display_name: account.name, username: account.username },
  });
  if (!error && data.user) return data.user.id;
  if (!error) throw new Error("demo_unavailable");

  const alreadyExists =
    error.code === "email_exists" || /already/i.test(error.message);
  if (!alreadyExists) throw error;

  const userId = await findUserIdByEmail(account.email);
  if (!userId) throw error;

  const { error: repairError } = await admin.auth.admin.updateUserById(userId, {
    password: account.password,
    email_confirm: true,
  });
  if (repairError) throw repairError;
  return userId;
}

async function findUserIdByEmail(email: string): Promise<string | null> {
  const admin = createSupabaseAdminClient();

  for (let page = 1; page <= userSearchMaxPages; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: userSearchPageSize,
    });
    if (error) throw error;

    const match = data.users.find((user) => user.email?.toLowerCase() === email);
    if (match) return match.id;
    if (data.users.length < userSearchPageSize) return null;
  }
  return null;
}
