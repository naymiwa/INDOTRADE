import { defineRouting } from "next-intl/routing";

export const locales = ["en", "id"] as const;
export type AppLocale = (typeof locales)[number];

export const LOCALE_COOKIE = "NEXT_LOCALE";

export function isLocale(value: unknown): value is AppLocale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export const routing = defineRouting({
  locales,
  // International buyers are the primary audience, so first-time visitors
  // always start in English, whatever their browser language is.
  defaultLocale: "en",
  localePrefix: "always",
  // We pick the locale ourselves in src/proxy.ts (saved cookie → English).
  localeDetection: false,
  localeCookie: false,
});
