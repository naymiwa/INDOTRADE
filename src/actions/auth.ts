"use server";

import { redirect as nextRedirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { setLocaleCookie } from "@/lib/i18n/locale-cookie";
import { isLocale } from "@/i18n/routing";
import { dashboardPathFor } from "@/lib/auth/guards";
import { createSession, destroySession } from "@/lib/auth/session";
import { EmailTakenError, authenticate, registerUser } from "@/lib/services/accounts";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { fieldErrors, formValues, type FormState } from "@/lib/validations/form";

/** Only same-site, locale-prefixed paths are accepted as ?next= targets (no open redirects). */
function safeNext(next: string | undefined) {
  if (!next || !/^\/(en|id)\/[A-Za-z0-9/_\-?=&%.]*$/.test(next) || next.startsWith("//")) return null;
  return next;
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = loginSchema.safeParse(values);
  const echo = { email: values.email };
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), values: echo };

  const user = await authenticate(parsed.data.email, parsed.data.password);
  if (!user) return { ok: false, formError: "invalidCredentials", values: echo };

  await createSession(user.id);

  const next = safeNext(values.next);
  if (next) nextRedirect(next);
  // Signing in restores the language saved on the profile.
  const current = await getLocale();
  const locale = isLocale(user.preferredLanguage) ? user.preferredLanguage : isLocale(current) ? current : "en";
  await setLocaleCookie(locale);
  redirect({ href: dashboardPathFor(user.role), locale });
  return { ok: true };
}

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  // Never echo a password back to the browser.
  const echo = Object.fromEntries(Object.entries(values).filter(([k]) => k !== "password"));
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), values: echo, formError: "fixErrors" };

  const locale = await getLocale();
  let user: { id: string; role: "BUYER" | "SUPPLIER" };
  try {
    user = await registerUser(parsed.data, isLocale(locale) ? locale : "en");
  } catch (e) {
    if (e instanceof EmailTakenError) return { ok: false, errors: { email: ["emailTaken"] }, values: echo };
    console.error("register failed", e);
    return { ok: false, formError: "genericError", values: echo };
  }

  await createSession(user.id);
  redirect({ href: dashboardPathFor(user.role), locale });
  return { ok: true };
}

export async function signOut() {
  await destroySession();
  const locale = await getLocale();
  redirect({ href: "/", locale });
}
