import "server-only";
import { sourcingBriefSchema, type ExtractContext } from "./brief";
import { buildUserPrompt, SYSTEM_PROMPT } from "./prompt";
import { modelFromEnv, type AiProvider, type ExtractionOutcome } from "./provider";
import { briefJsonSchema } from "./schema";

/*
 * Gemini provider (Google AI Studio / Gemini Developer API). One structured-output
 * call turns the buyer's text into a SourcingBrief; the JSON schema is enforced by
 * the API and validated again by zod. Gemini never sees supplier data and never
 * sends anything: matching is done in code against the database, and sending needs
 * the buyer's click.
 */

export const DEFAULT_GEMINI_MODEL = "gemini-3.1-flash-lite";
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

const REFUSAL_FINISH_REASONS = new Set(["SAFETY", "RECITATION", "BLOCKLIST", "PROHIBITED_CONTENT", "SPII", "IMAGE_SAFETY"]);

function apiKey() {
  return process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();
}

type GeminiResponse = {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
    finishReason?: string;
  }[];
  promptFeedback?: { blockReason?: string };
  modelVersion?: string;
};

async function extractWithGemini(input: string, ctx: ExtractContext, model: string): Promise<ExtractionOutcome> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey()! },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: buildUserPrompt(input, ctx) }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
          responseJsonSchema: briefJsonSchema,
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
      signal: AbortSignal.timeout(45_000),
      cache: "no-store",
    });
  } catch (error) {
    console.error("[agent] Gemini request failed", error);
    return { ok: false, reason: "error" };
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error(`[agent] Gemini API error ${response.status}: ${detail.slice(0, 200)}`);
    return { ok: false, reason: "error" };
  }

  let data: GeminiResponse;
  try {
    data = (await response.json()) as GeminiResponse;
  } catch {
    return { ok: false, reason: "unparsed" };
  }

  if (data.promptFeedback?.blockReason) return { ok: false, reason: "refusal" };
  const candidate = data.candidates?.[0];
  if (!candidate) return { ok: false, reason: "unparsed" };
  if (candidate.finishReason && REFUSAL_FINISH_REASONS.has(candidate.finishReason)) return { ok: false, reason: "refusal" };

  const text = candidate.content?.parts?.filter((p) => typeof p.text === "string" && !p.thought).map((p) => p.text).join("") ?? "";
  if (!text) return { ok: false, reason: "unparsed" };

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, reason: "unparsed" };
  }
  const parsed = sourcingBriefSchema.safeParse(json);
  if (!parsed.success) return { ok: false, reason: "unparsed" };
  return { ok: true, brief: parsed.data, model: data.modelVersion ?? model };
}

export const geminiProvider: AiProvider = {
  id: "gemini",
  name: "Gemini",
  defaultModel: DEFAULT_GEMINI_MODEL,
  configured: () => Boolean(apiKey()),
  model: () => modelFromEnv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL),
  extract: (input, ctx) => extractWithGemini(input, ctx, modelFromEnv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL)),
};
