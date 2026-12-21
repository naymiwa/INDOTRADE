import "server-only";
import { anthropicConfigured, extractWithClaude } from "./anthropic";
import { normaliseBrief, type ExtractContext, type ExtractResult } from "./brief";
import { extractOffline } from "./offline";

export { anthropicConfigured, anthropicModel } from "./anthropic";

/**
 * Provider switch. Claude when ANTHROPIC_API_KEY is set; otherwise, or when the
 * call fails, the offline parser, and the result says which one actually ran.
 */
export async function extractBrief(input: string, ctx: ExtractContext): Promise<ExtractResult> {
  if (anthropicConfigured()) {
    const out = await extractWithClaude(input, ctx);
    if (out.ok) return { provider: "anthropic", model: out.model, brief: normaliseBrief(out.brief, ctx.today) };
    return {
      provider: "offline",
      model: null,
      brief: normaliseBrief(extractOffline(input, ctx), ctx.today),
      fallbackReason: out.reason,
      ...("status" in out && out.status ? { fallbackStatus: out.status } : {}),
    };
  }
  return { provider: "offline", model: null, brief: normaliseBrief(extractOffline(input, ctx), ctx.today) };
}
