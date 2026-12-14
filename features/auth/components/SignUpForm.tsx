"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState, useState } from "react";
import { PiEnvelopeSimpleOpenBold } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { idleState } from "@/lib/action-state";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { signUp } from "../actions";
import { authContent } from "../content";
import { AuthHeading } from "./AuthShell";
import { FormAlert, PasswordField, TextField } from "@/components/FormFields";

export default function SignUpForm() {
  const content = authContent[useLanguage()];
  const [state, formAction, pending] = useActionState(signUp, idleState);
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const fieldError = (name: string) => {
    const code = fieldErrors?.[name];
    return code ? content.fieldErrors[code] : undefined;
  };

  if (state.status === "success") {
    return (
      <section className="auth-sheet" aria-live="polite">
        <PiEnvelopeSimpleOpenBold aria-hidden className="size-10 text-primary" />
        <h1 className="auth-heading mt-3">{content.signUp.checkEmailTitle}</h1>
        <p className="auth-intro">{content.signUp.checkEmailBody(email)}</p>
        <Button asChild variant="outline" size="lg" className="mt-6 h-11">
          <Link href={routes.login}>{content.signUp.switchAction}</Link>
        </Button>
      </section>
    );
  }

  return (
    <section className="auth-sheet" aria-labelledby="sign-up-title">
      <div id="sign-up-title">
        <AuthHeading
          title={content.signUp.title}
          emphasis={content.signUp.emphasis}
          intro={content.signUp.intro}
        />
      </div>

      <form action={formAction} noValidate className="mt-6">
        <FieldGroup className="gap-5">
          {state.status === "error" && state.code !== "invalid_input" && (
            <FormAlert>{content.errors[state.code] ?? content.errors.auth_unavailable}</FormAlert>
          )}
          <Suspense fallback={null}>
            <NextField />
          </Suspense>
          <TextField
            id="sign-up-username"
            name="username"
            label={content.fields.username}
            hint={content.fields.usernameHint}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={20}
            required
            value={username}
            onChange={(event) => setUsername(event.target.value.toLowerCase())}
            error={fieldError("username")}
          />
          <TextField
            id="sign-up-name"
            name="displayName"
            label={content.fields.displayName}
            autoComplete="nickname"
            maxLength={60}
            required
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            error={fieldError("displayName")}
          />
          <TextField
            id="sign-up-email"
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
            id="sign-up-password"
            label={content.fields.password}
            showLabel={content.fields.showPassword}
            hideLabel={content.fields.hidePassword}
            autoComplete="new-password"
            hint={content.signUp.passwordHint}
            error={fieldError("password")}
          />
          <Button type="submit" size="lg" className="h-11 w-full" disabled={pending}>
            {pending ? content.signUp.pending : content.signUp.submit}
          </Button>
        </FieldGroup>
      </form>

      <p className="auth-switch mt-5">
        {content.signUp.switchPrompt}{" "}
        <Link href={routes.login}>{content.signUp.switchAction}</Link>
      </p>
    </section>
  );
}

/** Carries ?next= (an invitation link) through sign-up and the email confirmation. */
function NextField() {
  const next = useSearchParams().get("next") ?? "";
  return <input type="hidden" name="next" value={next} />;
}
