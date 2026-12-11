"use client";

import { useState, type ComponentProps } from "react";
import { PiEyeBold, PiEyeSlashBold, PiWarningCircleBold } from "react-icons/pi";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

/** Labelled input with its hint and error wired up through aria attributes. */
export function TextField({
  id,
  label,
  error,
  hint,
  ...inputProps
}: ComponentProps<typeof Input> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ");

  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...inputProps}
      />
      {hint && !error && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>}
      {error && <FieldErrorText id={`${id}-error`}>{error}</FieldErrorText>}
    </Field>
  );
}

export function FieldErrorText({ id, children }: { id: string; children: string }) {
  return (
    <FieldError id={id}>
      <PiWarningCircleBold aria-hidden className="size-4 shrink-0" />
      {children}
    </FieldError>
  );
}

export function PasswordField({
  id,
  label,
  showLabel,
  hideLabel,
  error,
  hint,
  autoComplete,
}: {
  id: string;
  label: string;
  showLabel: string;
  hideLabel: string;
  error?: string;
  hint?: string;
  autoComplete: "current-password" | "new-password";
}) {
  const [visible, setVisible] = useState(false);
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ");

  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
        <Input
          id={id}
          name="password"
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required
          className="pr-12"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-sm text-muted-foreground hover:text-foreground"
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          aria-controls={id}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? (
            <PiEyeSlashBold aria-hidden className="size-5" />
          ) : (
            <PiEyeBold aria-hidden className="size-5" />
          )}
        </button>
      </div>
      {hint && !error && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>}
      {error && <FieldErrorText id={`${id}-error`}>{error}</FieldErrorText>}
    </Field>
  );
}

export function FormAlert({ children }: { children: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-sm border-2 border-foreground bg-surface px-3.5 py-3 text-sm leading-snug font-semibold text-foreground"
    >
      <PiWarningCircleBold
        aria-hidden
        className="mt-0.5 size-5 shrink-0 text-overload dark:text-accent"
      />
      <span>{children}</span>
    </div>
  );
}
