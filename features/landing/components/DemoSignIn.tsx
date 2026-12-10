"use client";

import { useActionState } from "react";
import { FormAlert } from "@/components/FormFields";
import { Button } from "@/components/ui/button";
import MagneticAction from "@/components/ui/MagneticAction";
import { signInAsDemo } from "@/features/auth/actions";
import { authContent } from "@/features/auth/content";
import { idleState } from "@/lib/action-state";
import { useLanguage } from "@/lib/preferences";

/**
 * Signs the visitor in to the shared demo account, the same action the demo
 * note on /login uses. The landing page shows the real app instead of a
 * separate in-page simulation.
 */
export default function DemoSignIn({
  label,
  pendingLabel,
  variant = "secondary",
}: {
  label: string;
  pendingLabel: string;
  variant?: "default" | "secondary";
}) {
  const language = useLanguage();
  const [state, formAction, pending] = useActionState(signInAsDemo, idleState);
  const errors = authContent[language].errors;

  return (
    <form action={formAction} className="demo-sign-in">
      <input type="hidden" name="language" value={language} />
      <MagneticAction disabled={pending}>
        <Button
          type="submit"
          variant={variant}
          size="lg"
          className="min-h-11"
          disabled={pending}
        >
          {pending ? pendingLabel : label}
        </Button>
      </MagneticAction>
      {state.status === "error" && (
        <FormAlert>{errors[state.code] ?? errors.demo_unavailable}</FormAlert>
      )}
    </form>
  );
}
