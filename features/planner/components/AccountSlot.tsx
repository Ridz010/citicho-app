import { NavUser } from "@/components/nav-user";
import { getSessionUser } from "@/features/auth/server/session";
import { getPlannerSnapshot } from "../server/queries";

/**
 * Server slot for the sidebar footer. Falls back to the email alone if the
 * profile cannot be read, so a database hiccup never hides the sign-out menu.
 */
export default async function AccountSlot() {
  const account = await readAccount();
  return <NavUser name={account.name} email={account.email} />;
}

async function readAccount(): Promise<{ name: string; email: string }> {
  try {
    const snapshot = await getPlannerSnapshot();
    return { name: snapshot.profile.displayName, email: snapshot.account.email };
  } catch {
    const email = (await getSessionUser())?.email ?? "";
    return { name: email.split("@")[0] || "CitiCho", email };
  }
}
