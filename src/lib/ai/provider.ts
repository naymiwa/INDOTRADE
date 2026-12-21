import "server-only";
import type { ExtractContext, SourcingBrief } from "./brief";

export type AiProviderId = "gemini" | "claude" | "grok";

export type ExtractionOutcome = { ok: true; brief: SourcingBrief; model: string } | { ok: false; reason: "error" | "refusal" | "unparsed" };

/**
 * One adapter per model family. Everything outside the provider cares only about
 * extracting a SourcingBrief from free text; the provider name and model are kept
 * for display and stored on the AgentRun.
 */
export type AiProvider = {
  id: AiProviderId;
  name: string;
  defaultModel: string;
  configured: () => boolean;
  model: () => string;
  extract: (input: string, ctx: ExtractContext) => Promise<ExtractionOutcome>;
};

/** AI_MODEL overrides any provider; the provider-specific variable, then the default, come next. */
export function modelFromEnv(providerVar: string, fallback: string) {
  return process.env.AI_MODEL?.trim() || process.env[providerVar]?.trim() || fallback;
}
