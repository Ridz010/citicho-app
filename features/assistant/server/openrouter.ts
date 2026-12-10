import "server-only";

/**
 * Minimal OpenRouter client for JSON answers. The key stays on the server;
 * the browser only ever sees the cleaned result of a Server Action.
 */
const endpoint = "https://openrouter.ai/api/v1/chat/completions";
const requestTimeoutMs = 20_000;

export const assistantModel = "openai/gpt-4o-mini";

export type AssistantErrorCode =
  | "not_configured"
  | "timeout"
  | "upstream"
  | "invalid_output";

export class AssistantError extends Error {
  constructor(
    readonly code: AssistantErrorCode,
    cause?: unknown,
  ) {
    super(code, { cause });
  }
}

interface JsonCompletionRequest {
  system: string;
  user: string;
  schemaName: string;
  schema: Record<string, unknown>;
  maxTokens: number;
}

export async function completeJson(request: JsonCompletionRequest): Promise<unknown> {
  const apiKey = process.env.OPEN_ROUTER_API_KEY;
  if (!apiKey) throw new AssistantError("not_configured");

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
        "X-Title": "CitiCho",
      },
      body: JSON.stringify({
        model: assistantModel,
        temperature: 0.2,
        max_tokens: request.maxTokens,
        messages: [
          { role: "system", content: request.system },
          { role: "user", content: request.user },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: request.schemaName, strict: true, schema: request.schema },
        },
      }),
      signal: AbortSignal.timeout(requestTimeoutMs),
      cache: "no-store",
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    throw new AssistantError(timedOut ? "timeout" : "upstream", error);
  }

  if (!response.ok) {
    throw new AssistantError("upstream", `OpenRouter ${response.status}`);
  }

  const body = (await response.json().catch(() => null)) as {
    choices?: { message?: { content?: string } }[];
  } | null;
  const content = body?.choices?.[0]?.message?.content;
  if (!content) throw new AssistantError("invalid_output");

  try {
    return JSON.parse(content);
  } catch (error) {
    throw new AssistantError("invalid_output", error);
  }
}
