import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { sourcingBriefSchema, type ExtractContext } from "./brief";
import { buildUserPrompt, SYSTEM_PROMPT } from "./prompt";
import { modelFromEnv, type AiProvider, type ExtractionOutcome } from "./provider";

/*
 * Claude provider. One structured-output call turns the buyer's text into a
 * SourcingBrief; the schema is enforced by the API and validated again by zod.
 * Claude never sees supplier data and never sends anything: matching is done
 * in code against the database, and sending needs the buyer's click.
 */

export const DEFAULT_CLAUDE_MODEL = "claude-opus-5-5";

let client: Anthropic | null = null;
function getClient() {
  client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: 45_000, maxRetries: 1 });
  return client;
}

async function extractWithClaude(input: string, ctx: ExtractContext, model: string): Promise<ExtractionOutcome> {
  try {
    const response = await getClient().beta.messages.parse({
      model,
      max_tokens: 4000,
      // If the model declines, the API retries on a fallback model it picks per refusal category.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: betaZodOutputFormat(sourcingBriefSchema) },
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserPrompt(input, ctx) }],
    });
    if (response.stop_reason === "refusal") return { ok: false, reason: "refusal" };
    const parsed = response.parsed_output ? sourcingBriefSchema.safeParse(response.parsed_output) : null;
    if (!parsed?.success) return { ok: false, reason: "unparsed" };
    return { ok: true, brief: parsed.data, model: response.model };
  } catch (error) {
    if (error instanceof Anthropic.APIError) console.error(`[agent] Claude API error ${error.status}: ${error.message}`);
    else console.error("[agent] Claude request failed", error);
    return { ok: false, reason: "error" };
  }
}

export const claudeProvider: AiProvider = {
  id: "claude",
  name: "Claude",
  defaultModel: DEFAULT_CLAUDE_MODEL,
  configured: () => Boolean(process.env.ANTHROPIC_API_KEY?.trim()),
  model: () => modelFromEnv("ANTHROPIC_MODEL", DEFAULT_CLAUDE_MODEL),
  extract: (input, ctx) => extractWithClaude(input, ctx, modelFromEnv("ANTHROPIC_MODEL", DEFAULT_CLAUDE_MODEL)),
};
