import "server-only";
import { sourcingBriefSchema, type ExtractContext } from "./brief";
import { buildUserPrompt, SYSTEM_PROMPT } from "./prompt";
import { modelFromEnv, type AiProvider, type ExtractionOutcome } from "./provider";
import { briefJsonSchema } from "./schema";

/*
 * Grok provider (xAI). xAI exposes an OpenAI-compatible Chat Completions API with
 * JSON Schema structured outputs. The response is validated again by zod; like
 * every provider it never sees supplier data and never sends anything.
 */

export const DEFAULT_GROK_MODEL = "grok-4.7";
const API_URL = "https://api.x.ai/v1/chat/completions";

function apiKey() {
  return process.env.XAI_API_KEY?.trim() || process.env.GROK_API_KEY?.trim();
}

type GrokResponse = {
  model?: string;
  choices?: {
    message?: { content?: string | null; refusal?: string | null };
    finish_reason?: string | null;
  }[];
};

async function extractWithGrok(input: string, ctx: ExtractContext, model: string): Promise<ExtractionOutcome> {
  let response: Response;
  try {
    response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey()}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildUserPrompt(input, ctx) },
        ],
        max_tokens: 4096,
        response_format: {
          type: "json_schema",
          json_schema: { name: "sourcing_brief", schema: briefJsonSchema, strict: true },
        },
      }),
      signal: AbortSignal.timeout(45_000),
      cache: "no-store",
    });
  } catch (error) {
    console.error("[agent] Grok request failed", error);
    return { ok: false, reason: "error" };
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error(`[agent] Grok API error ${response.status}: ${detail.slice(0, 200)}`);
    return { ok: false, reason: "error" };
  }

  let data: GrokResponse;
  try {
    data = (await response.json()) as GrokResponse;
  } catch {
    return { ok: false, reason: "unparsed" };
  }

  const choice = data.choices?.[0];
  if (!choice) return { ok: false, reason: "unparsed" };
  if (choice.message?.refusal || choice.finish_reason === "content_filter") return { ok: false, reason: "refusal" };

  const text = choice.message?.content?.trim();
  if (!text) return { ok: false, reason: "unparsed" };

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, reason: "unparsed" };
  }
  const parsed = sourcingBriefSchema.safeParse(json);
  if (!parsed.success) return { ok: false, reason: "unparsed" };
  return { ok: true, brief: parsed.data, model: data.model ?? model };
}

export const grokProvider: AiProvider = {
  id: "grok",
  name: "Grok",
  defaultModel: DEFAULT_GROK_MODEL,
  configured: () => Boolean(apiKey()),
  model: () => modelFromEnv("GROK_MODEL", modelFromEnv("XAI_MODEL", DEFAULT_GROK_MODEL)),
  extract: (input, ctx) => extractWithGrok(input, ctx, modelFromEnv("GROK_MODEL", modelFromEnv("XAI_MODEL", DEFAULT_GROK_MODEL))),
};
