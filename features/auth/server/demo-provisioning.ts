import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { demoAccount } from "../domain";

const userSearchPageSize = 200;
const userSearchMaxPages = 10;

/**
 * Makes sure the demo account exists, is confirmed, and still has the public
 * password. Uses the service-role key, and only for this account.
 */
export async function ensureDemoAccount(displayName: string): Promise<void> {
  const admin = createSupabaseAdminClient();

  const { error } = await admin.auth.admin.createUser({
    email: demoAccount.email,
    password: demoAccount.password,
    email_confirm: true,
    user_metadata: { display_name: displayName },
  });
  if (!error) return;

  const alreadyExists =
    error.code === "email_exists" || /already/i.test(error.message);
  if (!alreadyExists) throw error;

  const userId = await findUserIdByEmail(demoAccount.email);
  if (!userId) throw error;

  const { error: repairError } = await admin.auth.admin.updateUserById(userId, {
    password: demoAccount.password,
    email_confirm: true,
  });
  if (repairError) throw repairError;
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
