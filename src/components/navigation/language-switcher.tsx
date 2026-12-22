"use client";

import { useLocale, useTranslations } from "next-intl";
import { useParams, useSearchParams } from "next/navigation";
import { useRef, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { locales, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils/cn";

/** EN | ID segmented switch. Keeps the current page, its params and query string. */
export function LanguageSwitcher({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const t = useTranslations("Language");
  const current = useLocale();
  const pathname = usePathname();
  const params = useParams();
  const search = useSearchParams();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const prefetched = useRef(new Set<string>());

  /** Warm the other language's version of this page while the pointer is on its way to the button. */
  function prefetchLocale(locale: AppLocale) {
    if (locale === current) return;
    const key = `${locale}:${pathname}:${JSON.stringify(params)}:${search.toString()}`;
    if (prefetched.current.has(key)) return;
    prefetched.current.add(key);
    router.prefetch(
      // @ts-expect-error -- params always match the current pathname
      { pathname, params, query: Object.fromEntries(search.entries()) },
      { locale },
    );
  }

  function switchTo(locale: AppLocale) {
    if (locale === current) return;
    // Remember the choice for signed-in users in the background; the page change never waits for it.
    void fetch("/api/preferences/language", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale }),
      keepalive: true,
    }).catch(() => {});
    startTransition(() => {
      router.replace(
        // @ts-expect-error -- params always match the current pathname
        { pathname, params, query: Object.fromEntries(search.entries()) },
        { locale, scroll: false },
      );
    });
  }

  return (
    <div
      role="group"
      aria-label={t("switchTo")}
      className={cn(
        "inline-flex items-center rounded-[10px] border p-0.5 text-xs font-semibold",
        tone === "light" ? "border-line bg-surface" : "border-white/20 bg-white/5",
        pending && "opacity-70",
        className,
      )}
    >
      {locales.map((locale) => {
        const active = locale === current;
        return (
          <button
            key={locale}
            type="button"
            lang={locale}
            onClick={() => switchTo(locale)}
            onPointerEnter={() => prefetchLocale(locale)}
            onFocus={() => prefetchLocale(locale)}
            onTouchStart={() => prefetchLocale(locale)}
            aria-pressed={active}
            title={t(locale)}
            className={cn(
              "rounded-[8px] px-2.5 py-1 uppercase transition-colors",
              active
                ? tone === "light"
                  ? "bg-bark-800 text-white"
                  : "bg-white text-bark-900"
                : tone === "light"
                  ? "text-muted hover:text-ink"
                  : "text-white/75 hover:text-white",
            )}
          >
            {locale}
            <span className="sr-only"> — {t(locale)}</span>
          </button>
        );
      })}
    </div>
  );
}
