import { Clock, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { categoryName } from "@/lib/catalog/categories";
import { useLabel } from "@/lib/i18n/labels";
import type { ProductCardData } from "@/lib/services/products";
import { cn } from "@/lib/utils/cn";
import { formatMoney, formatNumber } from "@/lib/utils/format";
import { ProductVisual } from "./product-visual";

export function usePriceLabel() {
  const t = useTranslations("Products");
  const unit = useLabel("Units");
  const locale = useLocale();
  return (p: { priceMin: number | null; priceMax: number | null; currency: string; priceUnit: string | null }) => {
    if (p.priceMin === null) return t("priceOnRequest");
    const u = unit(p.priceUnit) || "unit";
    const min = formatMoney(p.priceMin, p.currency, locale);
    if (p.priceMax === null || p.priceMax === p.priceMin) return t("priceSingle", { min, unit: u });
    return t("priceRange", { min, max: formatMoney(p.priceMax, p.currency, locale), unit: u });
  };
}

const focusRing =
  "has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-bark-800 has-[a:focus-visible]:ring-offset-2 has-[a:focus-visible]:ring-offset-canvas";

export function ProductCard({ product }: { product: ProductCardData }) {
  const t = useTranslations("Products");
  const tc = useTranslations("Common");
  const unit = useLabel("Units");
  const availability = useLabel("Availability");
  const locale = useLocale();
  const price = usePriceLabel();

  const category = categoryName(product.category, locale);
  const moq = `${formatNumber(product.moq, locale)} ${unit(product.moqUnit)}`;
  const leadTime = product.leadTimeDays ? tc("days", { count: product.leadTimeDays }) : null;
  const availabilityLabel = availability(product.availability);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-[var(--shadow-pop)]",
        focusRing,
      )}
    >
      <div className="grid overflow-hidden">
        <ProductVisual
          imageId={product.imageId}
          categorySlug={product.category.slug}
          alt={product.name}
          className="col-start-1 row-start-1 aspect-[16/10] [&_img]:transition-transform [&_img]:duration-500 group-hover:[&_img]:scale-[1.04]"
        />
        {/* Strong bottom scrim so white text stays readable on light photos. */}
        <span
          aria-hidden
          className="pointer-events-none relative col-start-1 row-start-1 bg-[linear-gradient(180deg,transparent_22%,rgb(40_33_27/0.32)_44%,rgb(40_33_27/0.78)_68%,rgb(40_33_27/0.96)_100%)]"
        />
        <span className="relative col-start-1 row-start-1 m-3 inline-flex items-center gap-1 self-start justify-self-start rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-bark-800 shadow-sm ring-1 ring-bark-900/5">
          <MapPin className="size-3" aria-hidden />
          {product.origin}
        </span>
        <div className="relative col-start-1 row-start-1 self-end p-4 text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.4)]">
          <span className="text-[10px] uppercase tracking-wide text-white/90">{category}</span>
          <h3 className="mt-0.5 text-[16px] font-semibold leading-snug">
            <Link
              href={`/suppliers/${product.supplier.slug}#product-${product.slug}`}
              className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none group-hover:underline"
            >
              {product.name}
            </Link>
          </h3>
          <p className="mt-0.5 text-[12px] text-white/85">{t("by", { supplier: product.supplier.companyName })}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col border-t border-line p-4">
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted">{t("price")}</p>
          <p className="text-[16px] font-semibold tabular-nums text-ink">{price(product)}</p>
        </div>

        <div className="mt-auto pt-3">
          <dl className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-3 text-[12px]">
            <div className="flex items-center gap-1.5">
              <dt className="text-muted">{t("moq")}:</dt>
              <dd className="font-semibold tabular-nums text-ink">{moq}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <dt className="text-muted">{t("estimatedArrival")}</dt>
              <dd className="inline-flex items-center gap-1 font-medium tabular-nums text-bark-700">
                <Clock className="size-3.5" aria-hidden />
                {leadTime ?? "—"}
              </dd>
            </div>
            {product.availability !== "AVAILABLE" && (
              <div className="flex items-center gap-1">
                <dt className="sr-only">{t("availability")}</dt>
                <dd className="inline-flex items-center gap-1 text-warning">
                  <span aria-hidden className="size-1.5 rounded-full bg-warning" />
                  {availabilityLabel}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </article>
  );
}
