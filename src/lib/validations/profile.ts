import { z } from "zod";
import { locales } from "@/i18n/routing";
import { BUYER_BUSINESS_TYPES } from "@/lib/catalog/options";
import { COUNTRY_CODES } from "@/lib/catalog/regions";
import { oneOf, optionalText, text } from "./form";

export const buyerProfileSchema = z.object({
  fullName: text(80),
  companyName: text(120),
  country: oneOf(COUNTRY_CODES),
  businessType: oneOf(BUYER_BUSINESS_TYPES),
  phone: optionalText(40).refine((v) => v === null || /^\+?[0-9 ()-]{6,40}$/.test(v), { error: "phone" }),
  preferredLanguage: oneOf(locales),
});
