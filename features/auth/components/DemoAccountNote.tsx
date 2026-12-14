"use client";

import { useActionState, useEffect, useState } from "react";
import { PiCheckBold, PiCopyBold } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { idleState } from "@/lib/action-state";
import { useLanguage } from "@/lib/preferences";
import { signInAsDemo } from "../actions";
import { authContent } from "../content";
import { demoAccount, demoAccounts } from "../domain";
import { FormAlert } from "@/components/FormFields";

const copiedResetMs = 1600;

/**
 * Sticky note with the demo accounts and a one-click sign-in for each. All
 * three share the public password; each is a separate account with its own
 * data, so two windows can play two friends.
 */
export default function DemoAccountNote() {
  const language = useLanguage();
  const content = authContent[language];
  const [state, formAction, pending] = useActionState(signInAsDemo, idleState);

  return (
    <section className="demo-note" aria-labelledby="demo-note-title">
      <span className="demo-note-tag">{content.demo.tag}</span>
      <h2 id="demo-note-title">{content.demo.title}</h2>
      <p>{content.demo.body}</p>

      <dl className="demo-credentials">
        <Credential label={content.demo.emailLabel} value={demoAccount.email} />
        <Credential label={content.demo.passwordLabel} value={demoAccount.password} />
      </dl>

      {state.status === "error" && (
        <div className="mb-3">
          <FormAlert>{content.errors[state.code] ?? content.errors.demo_unavailable}</FormAlert>
        </div>
      )}

      <form action={formAction} className="grid gap-2">
        <input type="hidden" name="language" value={language} />
        <Button
          type="submit"
          name="account"
          value={demoAccounts[0].key}
          size="lg"
          variant="outline"
          className="demo-submit h-11"
          disabled={pending}
        >
          {pending ? content.demo.pending : content.demo.submit}
        </Button>
        <p className="mt-2 text-xs font-bold">{content.demo.accounts}</p>
        <p className="text-xs leading-relaxed">{content.demo.pickHint}</p>
        <div className="flex flex-wrap gap-2">
          {demoAccounts.slice(1).map((account) => (
            <Button
              key={account.key}
              type="submit"
              name="account"
              value={account.key}
              variant="outline"
              className="min-h-11"
              disabled={pending}
            >
              {content.demo.as(`${account.name} (@${account.username})`)}
            </Button>
          ))}
        </div>
      </form>
    </section>
  );
}

function Credential({ label, value }: { label: string; value: string }) {
  const content = authContent[useLanguage()];
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), copiedResetMs);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="demo-credential">
      <div className="min-w-0 py-1.5">
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
      <button
        type="button"
        className="demo-copy"
        onClick={copy}
        aria-label={copied ? content.demo.copied : content.demo.copy(label)}
      >
        {copied ? (
          <PiCheckBold aria-hidden className="size-4" />
        ) : (
          <PiCopyBold aria-hidden className="size-4" />
        )}
        <span aria-live="polite">{copied ? content.demo.copied : null}</span>
      </button>
    </div>
  );
}
