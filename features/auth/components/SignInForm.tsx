"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { idleState } from "@/lib/action-state";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { signIn } from "../actions";
import { authContent } from "../content";
import { AuthHeading } from "./AuthShell";
import { FormAlert, PasswordField, TextField } from "@/components/FormFields";

export default function SignInForm() {
  const content = authContent[useLanguage()];
  const [state, formAction, pending] = useActionState(signIn, idleState);
  // Controlled so a failed attempt keeps the email the person typed.
  const [email, setEmail] = useState("");
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const fieldError = (name: string) => {
    const code = fieldErrors?.[name];
    return code ? content.fieldErrors[code] : undefined;
  };

  return (
    <section className="auth-sheet" aria-labelledby="sign-in-title">
      <div id="sign-in-title">
        <AuthHeading
          title={content.signIn.title}
          emphasis={content.signIn.emphasis}
          intro={content.signIn.intro}
        />
      </div>

      <form action={formAction} noValidate className="mt-6">
        <FieldGroup className="gap-5">
          <Suspense fallback={null}>
            <SearchParamsBridge />
          </Suspense>
          {state.status === "error" && state.code !== "invalid_input" && (
            <FormAlert>{content.errors[state.code] ?? content.errors.auth_unavailable}</FormAlert>
          )}
          <TextField
            id="sign-in-email"
            name="email"
            type="email"
            label={content.fields.email}
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={fieldError("email")}
          />
          <PasswordField
            id="sign-in-password"
            label={content.fields.password}
            showLabel={content.fields.showPassword}
            hideLabel={content.fields.hidePassword}
            autoComplete="current-password"
            error={fieldError("password")}
          />
          <Button type="submit" size="lg" className="h-11 w-full" disabled={pending}>
            {pending ? content.signIn.pending : content.signIn.submit}
          </Button>
        </FieldGroup>
      </form>

      <p className="auth-switch mt-5">
        {content.signIn.switchPrompt}{" "}
        <Suspense fallback={<Link href={routes.signup}>{content.signIn.switchAction}</Link>}>
          <SignUpLink label={content.signIn.switchAction} />
        </Suspense>
      </p>
    </section>
  );
}

/**
 * Reads `?next=` and `?error=` from the URL. Kept in its own Suspense
 * boundary so the rest of the form still renders in the static shell.
 */
function SearchParamsBridge() {
  const searchParams = useSearchParams();
  const content = authContent[useLanguage()];
  const next = searchParams.get("next") ?? "";
  const linkError = searchParams.get("error");

  return (
    <>
      <input type="hidden" name="next" value={next} />
      {linkError && content.errors[linkError] && (
        <FormAlert>{content.errors[linkError]}</FormAlert>
      )}
    </>
  );
}

/** Keeps an invitation link (?next=) when the visitor still needs an account. */
function SignUpLink({ label }: { label: string }) {
  const next = useSearchParams().get("next");
  return <Link href={next ? `${routes.signup}?next=${encodeURIComponent(next)}` : routes.signup}>{label}</Link>;
}
