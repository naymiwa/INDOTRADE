"use server";

import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { isLocale } from "@/i18n/routing";

/** Saves the language choice on the signed-in user's profile (guests use the cookie). */
export async function saveLanguagePreference(locale: string) {
  if (!isLocale(locale)) return { ok: false as const };
  const user = await getSessionUser();
  if (!user) return { ok: true as const, persisted: "cookie" as const };
  await db.user.update({ where: { id: user.id }, data: { preferredLanguage: locale } });
  return { ok: true as const, persisted: "profile" as const };
}
