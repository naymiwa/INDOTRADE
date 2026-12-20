import { useLocale, useTranslations } from "next-intl";
import { usePriceLabel } from "@/components/products/product-card";
import { ProductVisual } from "@/components/products/product-visual";
import { Badge } from "@/components/ui/badge";
import { attributesFor } from "@/lib/catalog/attributes";
import { categoryName } from "@/lib/catalog/categories";
import { useLabel } from "@/lib/i18n/labels";
import type { SupplierProfileView } from "@/lib/services/suppliers";
import { formatNumber } from "@/lib/utils/format";

/** One product on the supplier profile: key sourcing facts + category specifications. */
export function ProductRow({ product: p }: { product: SupplierProfileView["products"][number] }) {
  const t = useTranslations("SupplierProfile");
  const tp = useTranslations("Products");
  const tc = useTranslations("Common");
  const unit = useLabel("Units");
  const attr = useLabel("Attributes");
  const availability = useLabel("Availability");
  const locale = useLocale();
  const price = usePriceLabel();
  const defs = attributesFor(p.category.slug);

  return (
    <article id={`product-${p.slug}`} className="scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-surface md:grid md:grid-cols-[240px_1fr]">
      <ProductVisual imageId={p.imageIds[0] ?? null} categorySlug={p.category.slug} alt={p.name} noImageLabel={tp("noImage")} photoNote={p.isDemo ? tp("stockPhoto") : undefined} className="md:aspect-auto md:h-full" />
      <div className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-sage-700">{categoryName(p.category, locale)}</p>
            <h3 className="mt-0.5 text-base font-semibold">{p.name}</h3>
          </div>
          <Badge tone={p.availability === "AVAILABLE" ? "success" : "sun"}>{availability(p.availability)}</Badge>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-bark-700">{p.description}</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-surface-2 p-3 text-[13px] sm:grid-cols-4">
          <div>
            <dt className="text-muted">{tp("moq")}</dt>
            <dd className="font-medium">
              {formatNumber(p.moq, locale)} {unit(p.moqUnit)}
            </dd>
          </div>
          <div>
            <dt className="text-muted">{tp("price")}</dt>
            <dd className="font-medium">{price(p)}</dd>
          </div>
          <div>
            <dt className="text-muted">{tp("leadTime")}</dt>
            <dd className="font-medium">{p.leadTimeDays ? tc("days", { count: p.leadTimeDays }) : tc("notProvided")}</dd>
          </div>
          <div>
            <dt className="text-muted">{t("monthlyCapacity")}</dt>
            <dd className="font-medium">{p.monthlyCapacity ? `${formatNumber(p.monthlyCapacity, locale)} ${unit(p.capacityUnit)}` : tc("notProvided")}</dd>
          </div>
        </dl>
        {p.attributes.length > 0 && (
          <div className="mt-4">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">{t("specifications")}</h4>
            <dl className="mt-2 grid gap-x-6 gap-y-1.5 text-[13px] sm:grid-cols-2">
              {p.attributes.map((a) => {
                const u = a.unit ?? defs.find((d) => d.key === a.key)?.unit;
                return (
                  <div key={a.key} className="flex justify-between gap-3 border-b border-dashed border-line pb-1.5">
                    <dt className="text-muted">{attr(a.key)}</dt>
                    <dd className="text-right font-medium">
                      {a.value}
                      {u && !a.value.includes(u) ? ` ${u}` : ""}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        )}
      </div>
    </article>
  );
}
