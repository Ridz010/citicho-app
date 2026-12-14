"use client";

import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/preferences";
import { changeUsername, saveNotificationPreferences } from "../actions";
import { socialContent, socialError } from "../content";
import type { NotificationPreferences } from "../server/repository";

const keys = ["friendRequests", "invitations", "chat", "progress", "streak", "nudges", "tasks"] as const;

/** Settings: the username friends search for, and which social notifications arrive. */
export default function SocialSettings({
  preferences,
  username,
  isDemo,
}: {
  preferences: NotificationPreferences;
  username: string | null;
  isDemo: boolean;
}) {
  const language = useLanguage();
  const content = socialContent[language].preferences;
  const [values, setValues] = useState(preferences);
  const [name, setName] = useState(username ?? "");
  const [pending, startTransition] = useTransition();
  const usernameId = useId();

  function savePreferences(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await saveNotificationPreferences(values);
      if (result.ok) toast.success(content.saved);
      else toast.error(socialError(language, result.code));
    });
  }

  function saveUsername(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await changeUsername({ username: name });
      if (result.ok) toast.success(content.usernameSaved);
      else toast.error(socialError(language, result.code));
    });
  }

  return (
    <div id="notifications" className="grid scroll-mt-24 items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="paper-plain" aria-labelledby="social-notifications-title">
        <h2 id="social-notifications-title" className="sheet-title">
          {content.title}
        </h2>
        <p className="sheet-intro">{content.intro}</p>
        <form onSubmit={savePreferences} className="mt-3 grid gap-2">
          {keys.map((key) => (
            <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
              <input
                type="checkbox"
                checked={values[key]}
                onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.checked }))}
                className="size-4 accent-foreground"
              />
              {content.items[key]}
            </label>
          ))}
          <Button type="submit" variant="outline" className="mt-2 min-h-11 justify-self-start" disabled={pending}>
            {content.save}
          </Button>
        </form>
      </section>

      {username !== null && (
        <section className="paper-plain" aria-labelledby="username-title">
          <h2 id="username-title" className="sheet-title">
            {content.usernameTitle}
          </h2>
          <p className="sheet-intro">{isDemo ? content.usernameDemo : content.usernameIntro}</p>
          <form onSubmit={saveUsername} className="mt-3 grid gap-2">
            <label htmlFor={usernameId} className="sr-only">
              {content.usernameTitle}
            </label>
            <div className="flex gap-2">
              <span className="inline-grid h-11 place-items-center font-extrabold" aria-hidden>
                @
              </span>
              <Input
                id={usernameId}
                value={name}
                maxLength={20}
                pattern="[a-z0-9_]{3,20}"
                disabled={isDemo}
                onChange={(event) => setName(event.target.value.toLowerCase())}
                autoComplete="username"
                spellCheck={false}
              />
            </div>
            <Button type="submit" variant="outline" className="min-h-11 justify-self-start" disabled={pending || isDemo || name === username}>
              {content.usernameSave}
            </Button>
          </form>
        </section>
      )}
    </div>
  );
}
