import { Clock, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { categoryName } from "@/lib/catalog/categories";
import { useLabel } from "@/lib/i18n/labels";
import type { ProductCardData } from "@/lib/services/products";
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

export function ProductCard({ product }: { product: ProductCardData }) {
  const t = useTranslations("Products");
  const tc = useTranslations("Common");
  const unit = useLabel("Units");
  const availability = useLabel("Availability");
  const locale = useLocale();
  const price = usePriceLabel();

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-pop)]">
      <ProductVisual imageId={product.imageId} categorySlug={product.category.slug} alt={product.name} noImageLabel={t("noImage")} photoNote={product.isDemo ? t("stockPhoto") : undefined} />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-sage-700">{categoryName(product.category, locale)}</span>
          <div className="flex gap-1">
            {product.availability !== "AVAILABLE" && <Badge tone="sun">{availability(product.availability)}</Badge>}
            {product.isDemo && <Badge tone="demo">{tc("demo")}</Badge>}
          </div>
        </div>
        <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-ink">
          <Link href={`/suppliers/${product.supplier.slug}#product-${product.slug}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        <p className="mt-0.5 text-[13px] text-muted">{t("by", { supplier: product.supplier.companyName })}</p>

        <dl className="mt-auto grid gap-1.5 border-t border-line pt-3 text-[13px]">
          <div className="flex justify-between gap-2">
            <dt className="text-muted">{t("moq")}</dt>
            <dd className="font-medium text-ink">
              {formatNumber(product.moq, locale)} {unit(product.moqUnit)}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted">{t("price")}</dt>
            <dd className="text-right font-medium text-ink">{price(product)}</dd>
          </div>
          <div className="flex items-center justify-between gap-2 text-muted">
            <dd className="flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden />
              {product.origin}
            </dd>
            {product.leadTimeDays && (
              <dd className="flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden />
                {tc("days", { count: product.leadTimeDays })}
              </dd>
            )}
          </div>
        </dl>
      </div>
    </article>
  );
}
