import "server-only";
import { claudeProvider } from "./anthropic";
import { normaliseBrief, type ExtractContext, type ExtractResult } from "./brief";
import { geminiProvider } from "./gemini";
import { grokProvider } from "./grok";
import { extractOffline } from "./offline";
import type { AiProvider, AiProviderId } from "./provider";

export type { AiProviderId } from "./provider";

const PROVIDERS: Record<AiProviderId, AiProvider> = {
  gemini: geminiProvider,
  claude: claudeProvider,
  grok: grokProvider,
};

// Auto-detection order when AI_PROVIDER is empty.
const AUTO_ORDER: AiProviderId[] = ["gemini", "claude", "grok"];

const PROVIDER_ALIASES: Record<string, AiProviderId> = {
  gemini: "gemini",
  google: "gemini",
  claude: "claude",
  anthropic: "claude",
  grok: "grok",
  xai: "grok",
  "x-ai": "grok",
};

/**
 * The live provider selected by AI_PROVIDER (gemini | claude | grok), or the
 * first provider with a configured key when AI_PROVIDER is empty. Null means
 * the offline parser only.
 */
export function activeProvider(): AiProvider | null {
  const requested = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (requested) {
    const id = PROVIDER_ALIASES[requested];
    if (!id) {
      console.warn(`[agent] Unknown AI_PROVIDER "${requested}"; auto-detecting instead.`);
    } else {
      return PROVIDERS[id].configured() ? PROVIDERS[id] : null;
    }
  }
  return AUTO_ORDER.map((id) => PROVIDERS[id]).find((p) => p.configured()) ?? null;
}

export function activeModel(): string | null {
  return activeProvider()?.model() ?? null;
}

/** Display name for a stored run.provider value, including legacy "anthropic". */
export function providerDisplayName(provider: string) {
  if (provider === "gemini") return "Gemini";
  if (provider === "claude" || provider === "anthropic") return "Claude";
  if (provider === "grok") return "Grok";
  return provider;
}

function offlineFallback(input: string, ctx: ExtractContext, fallbackReason?: "error" | "refusal" | "unparsed"): ExtractResult {
  return {
    provider: "offline",
    model: null,
    brief: normaliseBrief(extractOffline(input, ctx), ctx.today),
    ...(fallbackReason ? { fallbackReason } : {}),
  };
}

/**
 * Provider switch. The selected live provider runs when configured; when no key
 * is set, or when the live call fails, the offline parser runs and the result
 * says which one actually ran.
 */
export async function extractBrief(input: string, ctx: ExtractContext): Promise<ExtractResult> {
  const provider = activeProvider();
  if (!provider) return offlineFallback(input, ctx);
  const out = await provider.extract(input, ctx);
  if (out.ok) return { provider: provider.id, model: out.model, brief: normaliseBrief(out.brief, ctx.today) };
  return offlineFallback(input, ctx, out.reason);
}
