import type { z } from "zod";

/**
 * What a Server Action hands back to a form. Errors are codes, not sentences,
 * so the client can show them in the visitor's language.
 */
export type ActionState<Data = undefined> =
  | { status: "idle" }
  | { status: "success"; code: string; data?: Data }
  | {
      status: "error";
      code: string;
      fieldErrors?: Partial<Record<string, string>>;
    };

export const idleState = { status: "idle" } as const satisfies ActionState;

export function errorState(
  code: string,
  fieldErrors?: Partial<Record<string, string>>,
): ActionState<never> {
  return { status: "error", code, fieldErrors };
}

/** First error code per field, e.g. `{ title: "required" }`. */
export function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    result[field] ??= issue.message;
  }
  return result;
}
