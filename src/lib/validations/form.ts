import { z } from "zod";

/*
 * Shared shape for every server-action form.
 * Errors are translation KEYS (e.g. "required"); the client translates them
 * under the "Validation" namespace, so validation works in both languages.
 */
export type FormState<Values = Record<string, string>> = {
  ok: boolean;
  /** field name → validation keys */
  errors?: Record<string, string[]>;
  /** key from the form's own namespace, e.g. "invalidCredentials" */
  formError?: string;
  /** echo of submitted values so the form keeps user input after an error */
  values?: Partial<Values>;
  message?: string;
};

export const initialFormState: FormState = { ok: false };

export function fieldErrors(error: z.ZodError) {
  return z.flattenError(error).fieldErrors as Record<string, string[]>;
}

/** FormData → plain object of strings (files and repeated keys handled by callers). */
export function formValues(formData: FormData) {
  const out: Record<string, string> = {};
  for (const [k, v] of formData.entries()) {
    if (typeof v === "string" && !k.startsWith("$ACTION")) out[k] = v;
  }
  return out;
}

// Reusable field rules. Messages are keys, see messages/*.json → Validation.
export const text = (max = 120) => z.string().trim().min(1, { error: "required" }).max(max, { error: "tooLong" });
export const optionalText = (max = 500) =>
  z
    .string()
    .trim()
    .max(max, { error: "tooLong" })
    .optional()
    .transform((v) => (v ? v : null));
export const email = z.string().trim().toLowerCase().min(1, { error: "required" }).max(160, { error: "tooLong" }).pipe(z.email({ error: "email" }));
export const password = z
  .string()
  .min(8, { error: "passwordMin" })
  .max(128, { error: "tooLong" })
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), { error: "passwordWeak" });
export const oneOf = <T extends readonly [string, ...string[]]>(values: T) =>
  z.enum(values, { error: () => ({ message: "invalidOption" }) });
