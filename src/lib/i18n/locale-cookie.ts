import "server-only";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, type AppLocale } from "@/i18n/routing";

export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Server actions that redirect to another language render the target in the
 * same response, so proxy.ts never sees that navigation. Set the cookie here
 * so the chosen language also sticks for the next visit.
 */
export async function setLocaleCookie(locale: AppLocale) {
  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: LOCALE_COOKIE_MAX_AGE, sameSite: "lax" });
}
