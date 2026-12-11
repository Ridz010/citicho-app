"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { seedDemoData } from "@/features/planner/server/demo";
import {
  errorState,
  fieldErrorsFrom,
  type ActionState,
} from "@/lib/action-state";
import { routes, safeNextPath } from "@/lib/routes";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { demoAccount, signInSchema, signUpSchema } from "./domain";
import { ensureDemoAccount } from "./server/demo-provisioning";

function readLanguage(formData: FormData) {
  return formData.get("language") === "en" ? "en" : "id";
}

export async function signIn(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return errorState("invalid_input", fieldErrorsFrom(parsed.error));
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "email_not_confirmed") {
      return errorState("email_not_confirmed");
    }
    if (error.code === "invalid_credentials" || error.status === 400) {
      return errorState("invalid_credentials");
    }
    return errorState("auth_unavailable");
  }

  redirect(safeNextPath(String(formData.get("next") ?? "")));
}

export async function signUp(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = signUpSchema.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return errorState("invalid_input", fieldErrorsFrom(parsed.error));
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? (await headers()).get("origin") ?? "";
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
      emailRedirectTo: `${siteUrl}${routes.authCallback}`,
    },
  });

  if (error) {
    if (error.code === "weak_password") {
      return errorState("invalid_input", { password: "password_weak" });
    }
    if (error.code === "over_email_send_rate_limit") {
      return errorState("rate_limited");
    }
    return errorState("auth_unavailable");
  }

  if (data.session) redirect(routes.dashboard);

  // With email confirmation on, Supabase answers the same way for new and
  // existing addresses, so this message never reveals who has an account.
  return { status: "success", code: "check_email" };
}

export async function signInAsDemo(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const language = readLanguage(formData);
  const supabase = await createSupabaseServerClient();
  const credentials = {
    email: demoAccount.email,
    password: demoAccount.password,
  };

  let { data, error } = await supabase.auth.signInWithPassword(credentials);
  if (error) {
    try {
      await ensureDemoAccount(language === "en" ? "Demo account" : "Akun Demo");
    } catch {
      return errorState("demo_unavailable");
    }
    ({ data, error } = await supabase.auth.signInWithPassword(credentials));
  }
  if (error || !data.user) return errorState("demo_unavailable");

  try {
    await seedDemoData(supabase, data.user.id, language, { onlyIfEmpty: true });
  } catch {
    // Without its data the demo is a dead end, so do not leave the visitor
    // signed in to an app that cannot load.
    await supabase.auth.signOut();
    return errorState("database_unavailable");
  }

  redirect(routes.dashboard);
}

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect(routes.login);
}
