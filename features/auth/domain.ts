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

export const signUpSchema = z.object({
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
 * The shared demo account. Its password is public on purpose: the login page
 * shows it so judges and visitors can try the app. Row Level Security limits
 * the account to its own rows, and signing in repairs the password if anyone
 * changes it.
 */
export const demoAccount = {
  email: "demo@citicho.app",
  password: "cicil-sedikit-2026",
} as const;

export function isDemoEmail(email: string | null | undefined): boolean {
  return email?.toLowerCase() === demoAccount.email;
}
