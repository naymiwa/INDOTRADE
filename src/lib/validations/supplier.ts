import { z } from "zod";
import { CATEGORY_SLUGS } from "@/lib/catalog/categories";
import { CERTIFICATIONS, CURRENCIES, EMPLOYEE_RANGES, SUPPLIER_BUSINESS_TYPES, UNITS } from "@/lib/catalog/options";
import { COUNTRY_CODES, PROVINCES } from "@/lib/catalog/regions";
import { oneOf, optionalText, text } from "./form";

/*
 * Server-side rules for the supplier workspace forms. Error messages are
 * translation keys (see messages → Validation), like every other form.
 */

const custom = (ctx: z.RefinementCtx, message: string) => {
  ctx.addIssue({ code: "custom", message });
  return z.NEVER;
};

/** Whole number, optional. "" → null. */
export const optionalInt = (max = 1_000_000_000) =>
  z
    .string()
    .trim()
    .optional()
    .transform((v, ctx) => {
      if (!v) return null;
      if (!/^\d+$/.test(v)) return custom(ctx, "number");
      const n = Number(v);
      if (n <= 0) return custom(ctx, "positive");
      if (n > max) return custom(ctx, "tooLarge");
      return n;
    });

export const requiredInt = (max = 1_000_000_000) =>
  optionalInt(max).transform((v, ctx) => (v === null ? custom(ctx, "required") : v));

/** Money with up to 2 decimals, optional. */
export const optionalMoney = z
  .string()
  .trim()
  .optional()
  .transform((v, ctx) => {
    if (!v) return null;
    if (!/^\d+(\.\d{1,2})?$/.test(v)) return custom(ctx, "money");
    const n = Number(v);
    if (n <= 0) return custom(ctx, "positive");
    if (n > 9_999_999_999) return custom(ctx, "tooLarge");
    return n;
  });

export const optionalOneOf = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .string()
    .optional()
    .transform((v) => (v ? v : null))
    .pipe(z.enum(values, { error: () => ({ message: "invalidOption" }) }).nullable());

export const optionalDate = z
  .string()
  .trim()
  .optional()
  .transform((v, ctx) => {
    if (!v) return null;
    const d = new Date(`${v}T00:00:00Z`);
    return /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(d.getTime()) ? d : custom(ctx, "date");
  });

export const pick = <T extends readonly [string, ...string[]]>(values: T, max: number) =>
  z.array(z.enum(values, { error: () => ({ message: "invalidOption" }) })).max(max, { error: "tooMany" });

// ───────────────────────── Company profile ─────────────────────────

export const supplierProfileSchema = z
  .object({
    companyName: text(120),
    contactName: text(80),
    description: optionalText(2000),
    businessType: oneOf(SUPPLIER_BUSINESS_TYPES),
    province: oneOf(PROVINCES),
    city: optionalText(80),
    yearEstablished: optionalInt().refine((y) => y === null || (y >= 1900 && y <= new Date().getFullYear()), { error: "year" }),
    website: optionalText(200).refine((v) => v === null || /^https:\/\/[^\s/$.?#].[^\s]*$/i.test(v), { error: "url" }),
    employeeRange: optionalOneOf(EMPLOYEE_RANGES),
    monthlyCapacity: optionalInt(),
    capacityUnit: optionalOneOf(UNITS),
    facilities: optionalText(1000),
    customization: optionalText(1000),
    categories: pick(CATEGORY_SLUGS, CATEGORY_SLUGS.length),
    declaredCertifications: pick(CERTIFICATIONS, CERTIFICATIONS.length),
    exportMarkets: pick(COUNTRY_CODES, COUNTRY_CODES.length),
  })
  .superRefine((v, ctx) => {
    // Capacity is only comparable with a unit (see discovery filters).
    if (v.monthlyCapacity !== null && !v.capacityUnit) ctx.addIssue({ code: "custom", path: ["capacityUnit"], message: "required" });
  });

export type SupplierProfileInput = z.infer<typeof supplierProfileSchema>;

/** What a profile needs before buyers can find it. Returns the missing field names. */
export function publishBlockers(p: { description: string | null; categoryCount: number }) {
  const missing: ("description" | "categories")[] = [];
  if (!p.description || p.description.length < 40) missing.push("description");
  if (p.categoryCount === 0) missing.push("categories");
  return missing;
}

// ───────────────────────── Products ─────────────────────────

export const AVAILABILITY = ["AVAILABLE", "LIMITED", "MADE_TO_ORDER", "UNAVAILABLE"] as const;
export const MAX_PRODUCT_IMAGES = 4;

export const productSchema = z
  .object({
    category: oneOf(CATEGORY_SLUGS),
    name: text(120),
    description: text(2000),
    origin: text(120),
    moq: requiredInt(),
    moqUnit: oneOf(UNITS),
    priceMin: optionalMoney,
    priceMax: optionalMoney,
    currency: oneOf(CURRENCIES),
    priceUnit: optionalOneOf(UNITS),
    leadTimeDays: optionalInt(365),
    monthlyCapacity: optionalInt(),
    capacityUnit: optionalOneOf(UNITS),
    availability: oneOf(AVAILABILITY),
    intent: z.enum(["draft", "publish"]).catch("draft"),
  })
  .superRefine((v, ctx) => {
    if (v.priceMin !== null && v.priceMax !== null && v.priceMax < v.priceMin)
      ctx.addIssue({ code: "custom", path: ["priceMax"], message: "priceRange" });
    if (v.priceMax !== null && v.priceMin === null) ctx.addIssue({ code: "custom", path: ["priceMin"], message: "required" });
    if (v.priceMin !== null && !v.priceUnit) ctx.addIssue({ code: "custom", path: ["priceUnit"], message: "required" });
    if (v.monthlyCapacity !== null && !v.capacityUnit) ctx.addIssue({ code: "custom", path: ["capacityUnit"], message: "required" });
  });

export const attributeValue = optionalText(200);

// ───────────────────────── Documents ─────────────────────────

export const DOCUMENT_TYPE_KEYS = [
  "BUSINESS_LICENSE", "TAX_REGISTRATION", "EXPORT_REGISTRATION", "HALAL", "ORGANIC", "FOOD_SAFETY", "ISO",
  "TIMBER_LEGALITY", "PRODUCT_TEST", "OTHER",
] as const;
export const VISIBILITIES = ["PUBLIC", "BUYERS", "PRIVATE"] as const;

export const documentSchema = z
  .object({
    name: text(120),
    type: oneOf(DOCUMENT_TYPE_KEYS),
    certification: optionalOneOf(CERTIFICATIONS),
    issuer: optionalText(120),
    documentNumber: optionalText(80),
    issueDate: optionalDate,
    expiryDate: optionalDate,
    visibility: oneOf(VISIBILITIES),
  })
  .superRefine((v, ctx) => {
    if (v.issueDate && v.issueDate.getTime() > Date.now()) ctx.addIssue({ code: "custom", path: ["issueDate"], message: "pastDate" });
    if (v.issueDate && v.expiryDate && v.expiryDate <= v.issueDate)
      ctx.addIssue({ code: "custom", path: ["expiryDate"], message: "expiryBeforeIssue" });
  });

export const visibilitySchema = oneOf(VISIBILITIES);
