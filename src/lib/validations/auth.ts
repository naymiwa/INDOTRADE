import { z } from "zod";
import { BUYER_BUSINESS_TYPES, SUPPLIER_BUSINESS_TYPES } from "@/lib/catalog/options";
import { COUNTRY_CODES, PROVINCES } from "@/lib/catalog/regions";
import { email, oneOf, password, text } from "./form";

export const loginSchema = z.object({
  email,
  password: z.string().min(1, { error: "required" }).max(128),
});

const base = {
  fullName: text(80),
  email,
  password,
  companyName: text(120),
};

// Registration is a discriminated union on `role`: each role has its own fields.
export const registerSchema = z.discriminatedUnion("role", [
  z.object({ role: z.literal("BUYER"), ...base, country: oneOf(COUNTRY_CODES), businessType: oneOf(BUYER_BUSINESS_TYPES) }),
  z.object({ role: z.literal("SUPPLIER"), ...base, province: oneOf(PROVINCES), businessType: oneOf(SUPPLIER_BUSINESS_TYPES) }),
]);

export type RegisterInput = z.infer<typeof registerSchema>;
