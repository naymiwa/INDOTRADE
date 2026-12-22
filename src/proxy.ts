import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, isLocale, routing } from "@/i18n/routing";
import { SESSION_COOKIE } from "@/lib/auth/constants";

const intl = createIntlMiddleware(routing);
const ONE_YEAR = 60 * 60 * 24 * 365;

/*
 * Runs before every page request:
 *  1. No locale in the URL → redirect to the saved language, or English.
 *  2. Remember the locale in the URL in a cookie (language persistence for guests).
 *  3. Optimistic auth: dashboards without a session cookie go to /login.
 *     Real authorization (role + ownership) always happens on the server.
 */
export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const [, first, ...rest] = pathname.split("/");

  if (!isLocale(first)) {
    const saved = request.cookies.get(LOCALE_COOKIE)?.value;
    const locale = isLocale(saved) ? saved : routing.defaultLocale;
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  const section = rest[0];
  const protectedRoute =
    section === "buyer" ||
    section === "supplier" ||
    section === "admin" ||
    section === "products" ||
    (section === "suppliers" && rest.length === 1);
  if (protectedRoute && !request.cookies.has(SESSION_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${first}/login`;
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  const response = intl(request);
  if (request.cookies.get(LOCALE_COOKIE)?.value !== first) {
    response.cookies.set(LOCALE_COOKIE, first, { path: "/", maxAge: ONE_YEAR, sameSite: "lax" });
  }
  return response;
}

export const config = {
  // Skip API routes, Next.js internals and files with an extension.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
