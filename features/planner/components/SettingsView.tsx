"use client";

import type { ReactNode } from "react";
import { useActionState, useState, useTransition } from "react";
import { PiSignOutBold } from "react-icons/pi";
import { toast } from "sonner";
import { FieldErrorText, FormAlert, TextField } from "@/components/FormFields";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { signOut } from "@/features/auth/actions";
import { idleState, type ActionState } from "@/lib/action-state";
import { useLanguage } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { saveFocusSettings, saveProfile } from "../actions";
import { focusContent } from "../focus-content";
import { focusLimits } from "../domain/wellbeing";
import { formatHours, plannerContent } from "../content";
import { isoWeekdays, type IsoWeekday } from "../domain/dates";
import { dailyCapacities } from "../domain/schedule";
import { capacityLimits, displayNameMaxLength, hoursToMinutes } from "../domain/validation";
import type { PlannerSnapshot } from "../server/queries";
import { DemoTape } from "./PlanSide";
import { CellRow, PageHeading, minutesToCells } from "./primitives";

export default function SettingsView({ snapshot, social }: { snapshot: PlannerSnapshot; social?: ReactNode }) {
  const language = useLanguage();
  const content = plannerContent[language];
  const { profile } = snapshot;
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [hours, setHours] = useState(
    profile.weeklyCapacityMinutes ? String(profile.weeklyCapacityMinutes / 60) : "",
  );
  const [workDays, setWorkDays] = useState<IsoWeekday[]>(profile.workDays);

  const [state, formAction, pending] = useActionState(
    async (previous: ActionState, formData: FormData) => {
      const result = await saveProfile(previous, formData);
      if (result.status === "success") toast.success(content.settings.saved);
      return result;
    },
    idleState,
  );
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const fieldError = (name: string) => {
    const code = fieldErrors?.[name];
    return code ? content.fieldErrors[code] : undefined;
  };

  // Live preview of how the week is split, using the same rule as the plan.
  const parsedHours = Number(hours);
  const previewMinutes =
    parsedHours >= capacityLimits.minHours && parsedHours <= capacityLimits.maxHours
      ? hoursToMinutes(parsedHours)
      : 0;
  const preview = dailyCapacities(
    { workDays, defaultWeeklyMinutes: previewMinutes, weeklyOverrides: {} },
    "2026-01-05",
  );
  const previewByWeekday = new Map(
    [...preview.entries()].map(([, minutes], index) => [workDays[index], minutes]),
  );

  function toggleDay(day: IsoWeekday) {
    setWorkDays((current) =>
      current.includes(day)
        ? current.filter((value) => value !== day)
        : [...current, day].sort((a, b) => a - b),
    );
  }

  return (
    <div className="app-page">
      {snapshot.account.isDemo && <DemoTape language={language} />}
      <PageHeading lead={content.settings.title} emphasis={content.settings.emphasis} intro={content.settings.intro} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="paper-sheet" data-focus aria-labelledby="profile-title">
          <h2 id="profile-title" className="sheet-title mb-4">
            {content.settings.profileTitle}
          </h2>
          <form action={formAction} noValidate>
            <FieldGroup className="gap-5">
              {state.status === "error" && state.code !== "invalid_input" && (
                <FormAlert>{content.errors[state.code] ?? content.errors.save_failed}</FormAlert>
              )}
              <TextField
                id="settings-name"
                name="displayName"
                label={content.settings.displayName}
                maxLength={displayNameMaxLength}
                required
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                error={fieldError("displayName")}
              />
              <TextField
                id="settings-hours"
                name="weeklyHours"
                type="number"
                inputMode="decimal"
                min={capacityLimits.minHours}
                max={capacityLimits.maxHours}
                step={0.5}
                required
                label={content.settings.weeklyHours}
                hint={content.settings.weeklyHoursHint}
                value={hours}
                onChange={(event) => setHours(event.target.value)}
                error={fieldError("weeklyHours")}
              />

              <fieldset aria-describedby="settings-days-hint">
                <legend className="text-sm font-bold">{content.settings.workDays}</legend>
                <p id="settings-days-hint" className="mt-1 text-sm text-muted-foreground">
                  {content.settings.workDaysHint}
                </p>
                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
                  {isoWeekdays.map((day) => {
                    const checked = workDays.includes(day);
                    const minutes = previewByWeekday.get(day) ?? 0;
                    return (
                      <label
                        key={day}
                        className={cn(
                          "grid min-h-16 cursor-pointer content-between gap-1.5 rounded-sm border-2 p-2 text-sm font-bold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                          checked
                            ? "border-foreground bg-surface shadow-control"
                            : "border-dashed border-input text-muted-foreground hover:border-foreground",
                        )}
                      >
                        <input
                          type="checkbox"
                          name="workDays"
                          value={day}
                          checked={checked}
                          onChange={() => toggleDay(day)}
                          className="sr-only"
                        />
                        <span>{content.weekdayShort[day - 1]}</span>
                        {checked && minutes > 0 ? (
                          <span className="grid gap-1">
                            <CellRow size={7} cells={[{ state: "planned", count: minutesToCells(minutes) }]} />
                            <span className="text-[0.7rem] font-semibold tabular-nums">
                              {formatHours(minutes, language)}
                            </span>
                          </span>
                        ) : (
                          <span className="text-[0.7rem] font-semibold">
                            {checked ? "" : content.schedule.restDay}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
                {fieldError("workDays") && (
                  <div className="mt-2">
                    <FieldErrorText id="settings-days-error">{fieldError("workDays")!}</FieldErrorText>
                  </div>
                )}
              </fieldset>

              <Button type="submit" size="lg" className="h-11 justify-self-start" disabled={pending}>
                {pending ? content.settings.saving : content.settings.save}
              </Button>
            </FieldGroup>
          </form>
        </section>

        <div className="grid gap-6">
          <FocusSettings snapshot={snapshot} />
          <section className="paper-plain" aria-labelledby="account-title">
            <h2 id="account-title" className="sheet-title">
              {content.settings.accountTitle}
            </h2>
            <p className="mt-1 text-sm break-all text-muted-foreground">
              {content.settings.signedInAs(snapshot.account.email)}
            </p>
            <form action={signOut} className="mt-4">
              <Button type="submit" variant="outline" size="lg" className="h-11">
                <PiSignOutBold aria-hidden />
                {content.nav.signOut}
              </Button>
            </form>
          </section>
        </div>
      </div>
      {social}
    </div>
  );
}

const range = (limits: { min: number; max: number; step: number }) =>
  Array.from({ length: (limits.max - limits.min) / limits.step + 1 }, (_, i) => limits.min + i * limits.step);

/** Length of one focus block and the break after it. */
function FocusSettings({ snapshot }: { snapshot: PlannerSnapshot }) {
  const language = useLanguage();
  const content = focusContent[language].settings;
  const errors = plannerContent[language].errors;
  const [focus, setFocus] = useState(snapshot.profile.focusMinutes);
  const [pause, setPause] = useState(snapshot.profile.breakMinutes);
  const [pending, startTransition] = useTransition();
  const selectClass =
    "h-11 w-full rounded-sm border-2 border-input bg-surface px-2 text-base hover:border-foreground focus-visible:border-foreground md:text-sm";

  function save() {
    startTransition(async () => {
      const result = await saveFocusSettings({ focusMinutes: focus, breakMinutes: pause });
      if (result.ok) toast.success(content.saved);
      else toast.error(errors[result.code] ?? errors.save_failed);
    });
  }

  return (
    <section className="paper-plain" aria-labelledby="focus-settings-title">
      <h2 id="focus-settings-title" className="sheet-title">
        {content.title}
      </h2>
      <p className="sheet-intro">{content.intro}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <label htmlFor="focus-minutes" className="text-sm font-bold">
            {content.focusLabel}
          </label>
          <select id="focus-minutes" value={focus} onChange={(event) => setFocus(Number(event.target.value))} className={selectClass}>
            {range(focusLimits.focusMinutes).map((value) => (
              <option key={value} value={value}>
                {content.minutes(value)}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2">
          <label htmlFor="break-minutes" className="text-sm font-bold">
            {content.breakLabel}
          </label>
          <select id="break-minutes" value={pause} onChange={(event) => setPause(Number(event.target.value))} className={selectClass}>
            {range(focusLimits.breakMinutes).map((value) => (
              <option key={value} value={value}>
                {content.minutes(value)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Button type="button" variant="outline" size="lg" className="mt-4 h-11" disabled={pending} onClick={save}>
        {content.save}
      </Button>
    </section>
  );
}
