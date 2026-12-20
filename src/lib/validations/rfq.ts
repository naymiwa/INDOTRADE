import { z } from "zod";
import { CATEGORY_SLUGS } from "@/lib/catalog/categories";
import { CERTIFICATIONS, CURRENCIES, INCOTERMS, UNITS } from "@/lib/catalog/options";
import { COUNTRY_CODES } from "@/lib/catalog/regions";
import { oneOf, optionalText, text } from "./form";
import { optionalDate, optionalInt, optionalMoney, optionalOneOf, pick, requiredInt } from "./supplier";

export const MAX_INVITED_SUPPLIERS = 10;
export const ACTIVE_RFQ_STATUSES = ["OPEN", "RESPONSES_RECEIVED", "UNDER_REVIEW"] as const;

const startOfToday = () => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

/*
 * Date rules are field-level, not superRefine: zod skips object refinements
 * while any field is invalid, which would hide the date error until later.
 */
export const rfqSchema = z.object({
  category: oneOf(CATEGORY_SLUGS),
  title: text(140),
  productName: text(120),
  specifications: text(3000),
  quantity: requiredInt(),
  unit: oneOf(UNITS),
  destinationCountry: oneOf(COUNTRY_CODES),
  deliveryDate: optionalDate.refine((d) => d === null || d >= startOfToday(), { error: "futureDate" }),
  packaging: optionalText(300),
  requiredCertifications: pick(CERTIFICATIONS, CERTIFICATIONS.length),
  notes: optionalText(1000),
  visibility: z.enum(["CATEGORY", "INVITED"], { error: () => ({ message: "invalidOption" }) }),
  supplierIds: z.array(z.string().min(1).max(40)).max(MAX_INVITED_SUPPLIERS, { error: "tooManySuppliers" }),
  intent: z.enum(["draft", "submit"]).catch("draft"),
});

export type RfqInput = z.infer<typeof rfqSchema>;

export const quotationSchema = z.object({
  unitPrice: optionalMoney.transform((v, ctx) => {
    if (v === null) {
      ctx.addIssue({ code: "custom", message: "required" });
      return z.NEVER;
    }
    return v;
  }),
  currency: oneOf(CURRENCIES),
  moq: optionalInt(),
  availableQuantity: optionalInt(),
  leadTimeDays: requiredInt(365),
  paymentTerms: text(200),
  incoterms: optionalOneOf(INCOTERMS),
  validUntil: optionalDate.transform((d, ctx) => {
    if (d === null) {
      ctx.addIssue({ code: "custom", message: "required" });
      return z.NEVER;
    }
    if (d < startOfToday()) {
      ctx.addIssue({ code: "custom", message: "futureDate" });
      return z.NEVER;
    }
    return d;
  }),
  notes: optionalText(1000),
});

export const messageSchema = z.object({ content: text(2000) });
