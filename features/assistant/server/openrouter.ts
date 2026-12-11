import "server-only";
import { extractJson } from "./json";

/**
 * Minimal OpenRouter client for JSON answers. The key stays on the server;
 * the browser only ever sees the cleaned result of a Server Action.
 *
 * The model is configurable so a free model can be used during development
 * and a paid one in production without touching code:
 *   OPENROUTER_MODEL            first choice
 *   OPENROUTER_FALLBACK_MODELS  comma-separated, tried by OpenRouter in order
 *                               when the first choice is busy or down;
 *                               empty for the free defaults, "none" for no fallback
 */
const endpoint = "https://openrouter.ai/api/v1/chat/completions";
const requestTimeoutMs = 45_000;

const defaultModel = "nvidia/nemotron-3.5-super-vl:free";
const defaultFallbacks = ["google/gemma-4-31b-it:free", "google/gemma-4-26b-a4b-it:free"];

export function assistantModels(): string[] {
  const primary = process.env.OPENROUTER_MODEL?.trim() || defaultModel;
  const configured = process.env.OPENROUTER_FALLBACK_MODELS?.trim() ?? "";
  const fallbacks =
    configured === ""
      ? defaultFallbacks
      : configured === "none"
        ? []
        : configured.split(",").map((model) => model.trim()).filter(Boolean);
  return [primary, ...fallbacks.filter((model) => model !== primary)];
}

export type AssistantErrorCode =
  | "not_configured"
  | "quota"
  | "busy"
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

/** Text, or text plus images (data URLs) for the vision model. */
export type UserContent =
  | string
  | ({ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } })[];

interface JsonCompletionRequest {
  system: string;
  user: UserContent;
  /** Earlier turns of a conversation, oldest first. */
  history?: { role: "user" | "assistant"; content: string }[];
  schemaName: string;
  schema: Record<string, unknown>;
  maxTokens: number;
}

export interface JsonCompletion {
  data: unknown;
  /** The model that actually answered, shown next to the advice. */
  model: string;
}

function errorCodeFor(status: number): AssistantErrorCode {
  if (status === 401 || status === 403) return "not_configured";
  if (status === 402) return "quota";
  // 502 and 504 come back when a free provider times out under load.
  if (status === 429 || status === 502 || status === 503 || status === 504) return "busy";
  return "upstream";
}

export async function completeJson(request: JsonCompletionRequest): Promise<JsonCompletion> {
  const apiKey = process.env.OPEN_ROUTER_API_KEY;
  if (!apiKey) throw new AssistantError("not_configured");

  const models = assistantModels();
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
        model: models[0],
        models,
        temperature: 0.2,
        max_tokens: request.maxTokens,
        // Reasoning models would otherwise spend the whole budget thinking
        // and return an empty answer. Models without reasoning ignore this.
        reasoning: { enabled: false },
        messages: [
          { role: "system", content: `${request.system}\nReply with one JSON object only.` },
          ...(request.history ?? []),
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
    const detail = await response.text().catch(() => "");
    throw new AssistantError(
      errorCodeFor(response.status),
      `OpenRouter ${response.status} ${detail.slice(0, 300)}`,
    );
  }

  const body = (await response.json().catch(() => null)) as {
    model?: string;
    choices?: { message?: { content?: string | null }; finish_reason?: string }[];
  } | null;
  const content = body?.choices?.[0]?.message?.content;
  if (!content) {
    throw new AssistantError(
      "invalid_output",
      `empty reply, finish_reason=${body?.choices?.[0]?.finish_reason ?? "unknown"}`,
    );
  }

  try {
    return { data: extractJson(content), model: body?.model ?? models[0] };
  } catch (error) {
    throw new AssistantError("invalid_output", error);
  }
}
