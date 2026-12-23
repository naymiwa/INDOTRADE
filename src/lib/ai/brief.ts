import { z } from "zod";
import { CATEGORY_SLUGS } from "@/lib/catalog/categories";
import { CERTIFICATIONS, UNITS } from "@/lib/catalog/options";
import { COUNTRY_CODES } from "@/lib/catalog/regions";

/*
 * The sourcing brief: what the agent understood from the buyer's free text.
 * Every provider (Gemini, Claude, Grok or the offline parser) must return
 * exactly this shape. Fields the buyer did not state stay null; they are never guessed.
 *
 *   free text ──▶ provider.extract() ──▶ SourcingBrief ──▶ supplier matching (code, real DB rows)
 */
export const INTENTS = ["sourcing", "unclear", "off_topic", "prohibited"] as const;
export type Intent = (typeof INTENTS)[number];

export const sourcingBriefSchema = z.object({
  intent: z.enum(INTENTS).describe("sourcing: there is a product to source. unclear: cannot be understood. off_topic: not about sourcing. prohibited: asks for illegal goods."),
  ignoredText: z.string().nullable().describe("Parts of the message that are not about the sourcing request and were left out, quoted briefly, or null."),
  extraProducts: z.array(z.string()).describe("Other distinct products asked for besides productName. Empty if only one."),
  title: z.string().describe("Short RFQ title, max 120 characters, in the buyer's language."),
  productName: z.string().describe("The product being sourced, e.g. 'Organic coconut sugar'."),
  category: z.enum(CATEGORY_SLUGS).describe("Closest platform category."),
  specifications: z.string().describe("Product specifications the buyer stated (grade, size, moisture, colour, material...). Bullet-style plain text."),
  quantity: z.number().int().nullable().describe("Total quantity as a whole number, or null if not stated."),
  unit: z.enum(UNITS).nullable().describe("Unit for quantity. Metric tons and tonnes are 'ton'. Null if not stated."),
  destinationCountry: z.enum(COUNTRY_CODES).nullable().describe("ISO country code the goods ship to, or null if not stated."),
  deliveryDate: z.string().nullable().describe("Latest delivery date as YYYY-MM-DD, or null. 'By March 2027' means 2027-03-31."),
  packaging: z.string().nullable().describe("Packaging requirements, or null."),
  requiredCertifications: z.array(z.enum(CERTIFICATIONS)).describe("Only certifications the buyer explicitly asked for."),
  notes: z.string().nullable().describe("Other requirements (incoterms, samples, labelling...), or null."),
  searchTerms: z.array(z.string()).describe("3-6 short English keywords for the product, most specific first (e.g. \"coconut sugar\", \"palm sugar\", \"sugar\"). Used to search supplier catalogues."),
  openQuestions: z.array(z.string()).describe("What is missing or was assumed, as short questions to the buyer, in the buyer's language. Empty if nothing."),
});

export type SourcingBrief = z.infer<typeof sourcingBriefSchema>;

export type ExtractContext = {
  /** Buyer's own country, used only to point out an assumption, never filled in silently. */
  buyerCountry: string;
  locale: string;
  today: Date;
};

export type ExtractResult = {
  provider: "gemini" | "claude" | "grok" | "offline";
  model: string | null;
  brief: SourcingBrief;
  /** Set when a live provider was configured but could not answer, so the offline parser ran instead. */
  fallbackReason?: "error" | "refusal" | "unparsed";
  /** HTTP status of the failed Claude call, shown to help diagnose setup problems (401 key, 400 billing...). */
  fallbackStatus?: number;
};

export const MAX_AGENT_INPUT = 1200;
export const MIN_AGENT_INPUT = 3;

/** Clamp whatever a provider returned to the limits the RFQ form enforces. */
export function normaliseBrief(b: SourcingBrief, today: Date): SourcingBrief {
  // Models sometimes write "null" or "N/A" as text instead of leaving a field empty.
  const clip = (s: string, n: number) => (/^\s*(null|undefined|none|n\/a)\s*$/i.test(s) ? "" : s.trim().slice(0, n));
  const clipOrNull = (s: string | null, n: number) => (s && clip(s, n)) || null;
  const ignoredText = clipOrNull(b.ignoredText, 200);
  let deliveryDate = b.deliveryDate && /^\d{4}-\d{2}-\d{2}$/.test(b.deliveryDate) ? b.deliveryDate : null;
  if (deliveryDate && new Date(`${deliveryDate}T23:59:59Z`) < today) deliveryDate = null;
  return {
    ...b,
    // Leftover punctuation from removed code is not worth showing.
    ignoredText: ignoredText && /\p{L}/u.test(ignoredText) ? ignoredText : null,
    extraProducts: b.extraProducts.map((p) => clip(p, 80)).filter(Boolean).slice(0, 4),
    title: clip(b.title, 140) || clip(b.productName, 140),
    productName: clip(b.productName, 120),
    specifications: clip(b.specifications, 3000),
    quantity: b.quantity && b.quantity > 0 && b.quantity < 1e9 ? Math.round(b.quantity) : null,
    deliveryDate,
    packaging: clipOrNull(b.packaging, 300),
    notes: clipOrNull(b.notes, 1000),
    requiredCertifications: [...new Set(b.requiredCertifications)],
    searchTerms: [...new Set(b.searchTerms.map((t) => t.trim().toLowerCase()).filter((t) => t.length > 1))].slice(0, 8),
    openQuestions: b.openQuestions.map((q) => clip(q, 200)).filter(Boolean).slice(0, 5),
  };
}
