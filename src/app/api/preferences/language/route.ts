import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { isLocale } from "@/i18n/routing";

/**
 * Saves the language choice on the signed-in user's profile (guests use the cookie set by src/proxy.ts).
 * A plain route handler, not a server action, so the language switch never waits for it.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { locale?: unknown } | null;
  if (!isLocale(body?.locale)) return NextResponse.json({ ok: false }, { status: 400 });

  const user = await getSessionUser();
  if (user) await db.user.update({ where: { id: user.id }, data: { preferredLanguage: body.locale } });
  return NextResponse.json({ ok: true });
}
