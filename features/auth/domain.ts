import { z } from "zod";
import { displayNameMaxLength } from "@/features/planner/domain/validation";

export const passwordMinLength = 8;

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, { error: "required" })
  .pipe(z.email({ error: "invalid_email" }));

export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, { error: "required" }),
});

/** Usernames are how friends find each other: lowercase letters, digits and underscores. */
export const usernamePattern = /^[a-z0-9_]{3,20}$/;
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, { error: "required" })
  .regex(usernamePattern, { error: "invalid_username" });

export const signUpSchema = z.object({
  username: usernameSchema,
  displayName: z
    .string()
    .trim()
    .min(1, { error: "required" })
    .max(displayNameMaxLength, { error: "too_long" }),
  email: emailField,
  password: z
    .string()
    .min(passwordMinLength, { error: "password_short" })
    .max(72, { error: "too_long" }),
});

/**
 * Three independent demo accounts, so friendship, invitations, chat and the
 * group streak can be tried between real accounts (one per browser or
 * private window). The first is the main demo account.
 *
 * The shared demo account. Its password is public on purpose: the login page
 * shows it so judges and visitors can try the app. Row Level Security limits
 * the account to its own rows, and signing in repairs the password if anyone
 * changes it.
 */
export const demoAccount = {
  email: "demo@citicho.app",
  password: "cicil-sedikit-2026",
} as const;

export type DemoKey = "alya" | "raka" | "nadia";

export const demoAccounts: { key: DemoKey; email: string; password: string; username: string; name: string }[] = [
  { key: "alya", email: demoAccount.email, password: demoAccount.password, username: "alya_demo", name: "Alya" },
  { key: "raka", email: "raka.demo@citicho.app", password: demoAccount.password, username: "raka_demo", name: "Raka" },
  { key: "nadia", email: "nadia.demo@citicho.app", password: demoAccount.password, username: "nadia_demo", name: "Nadia" },
];

export function isDemoEmail(email: string | null | undefined): boolean {
  const value = email?.toLowerCase();
  return demoAccounts.some((account) => account.email === value);
}

export function demoAccountFor(key: unknown) {
  return demoAccounts.find((account) => account.key === key) ?? demoAccounts[0];
}
