import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

const POPULAR = ["coconut sugar", "arabica", "teak furniture", "batik", "black pepper"];

/** Plain GET form → /suppliers?q=… so search works even before JavaScript loads. */
export function HeroSearch({ action }: { action: string }) {
  const t = useTranslations("Home");
  return (
    <div>
      <form action={action} method="get" role="search" className="rounded-2xl border border-line bg-surface p-2 shadow-[var(--shadow-pop)]">
        <label htmlFor="hero-q" className="sr-only">
          {t("searchLabel")}
        </label>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="hero-q"
              name="q"
              type="search"
              autoComplete="off"
              placeholder={t("searchPlaceholder")}
              className="h-12 w-full rounded-xl bg-transparent pl-11 pr-3 text-[15px] text-ink placeholder:text-subtle focus-visible:outline-none"
            />
          </div>
          <Button type="submit" size="lg">
            {t("searchButton")}
          </Button>
        </div>
      </form>
      <p className="mt-3 flex flex-wrap items-center gap-2 text-[13px] text-muted">
        <span>{t("popular")}</span>
        {POPULAR.map((term) => (
          <Link
            key={term}
            href={`/suppliers?q=${encodeURIComponent(term)}`}
            className="rounded-md border border-line bg-surface px-2 py-0.5 text-bark-700 hover:border-line-strong hover:text-ink"
          >
            {term}
          </Link>
        ))}
      </p>
    </div>
  );
}
