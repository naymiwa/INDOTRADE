"use client";

import { useTranslations } from "next-intl";

/** Turns an error key from a server action into a sentence in the current language. */
export function useErrorText() {
  const tv = useTranslations("Validation");
  const ta = useTranslations("Auth");
  return (key?: string | string[]) => {
    const k = Array.isArray(key) ? key[0] : key;
    if (!k) return undefined;
    if (tv.has(k as never)) return tv(k as never);
    if (ta.has(k as never)) return ta(k as never);
    return k;
  };
}
