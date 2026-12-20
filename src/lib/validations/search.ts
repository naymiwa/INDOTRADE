import { z } from "zod";
import { CERTIFICATIONS, UNITS } from "@/lib/catalog/options";

/*
 * URL search params are user input: parse them, never trust them.
 * Invalid values are dropped instead of throwing, so a bad link still renders.
 */
const optionalText = z.string().trim().max(120).optional().catch(undefined).transform((v) => v || undefined);
const optionalSlug = z.string().regex(/^[a-z0-9-]+$/).max(60).optional().catch(undefined);
const optionalPositive = z.coerce.number().positive().max(1e9).optional().catch(undefined);
const optionalUnit = z.enum(UNITS).optional().catch(undefined);

export const supplierSearchSchema = z.object({
  q: optionalText,
  category: optionalSlug,
  province: optionalText,
  certification: z.enum(CERTIFICATIONS).optional().catch(undefined),
  evidence: z.enum(["documented", "reviewed"]).optional().catch(undefined),
  moqMax: optionalPositive,
  moqUnit: optionalUnit,
  capacityMin: optionalPositive,
  capacityUnit: optionalUnit,
  sort: z.enum(["relevance", "name"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(1000).optional().catch(undefined),
});

export const productSearchSchema = z.object({
  q: optionalText,
  category: optionalSlug,
  province: optionalText,
  supplier: optionalSlug,
  moqMax: optionalPositive,
  moqUnit: optionalUnit,
  sort: z.enum(["relevance", "name", "moq"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(1000).optional().catch(undefined),
});

type Raw = Record<string, string | string[] | undefined>;

/** Takes Next.js searchParams and returns typed filters. */
export function parseSearch<T extends z.ZodTypeAny>(schema: T, raw: Raw): z.infer<T> {
  const flat = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  return schema.parse(flat);
}

/** Rebuilds a query string from filters, e.g. for pagination links. */
export function toQuery(filters: Record<string, unknown>, overrides: Record<string, unknown> = {}) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...filters, ...overrides })) {
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  }
  const s = params.toString();
  return s ? `?${s}` : "";
}
