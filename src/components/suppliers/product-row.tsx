"use client";

/*
 * Compact expandable product row for the supplier profile: thumbnail,
 * category + name + one-line facts in the summary; description, the fact
 * grid and specifications expand below (<details>, works without JS).
 */
import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePriceLabel } from "@/components/products/product-card";
import { ProductVisual } from "@/components/products/product-visual";
import { Badge } from "@/components/ui/badge";
import { attributesFor } from "@/lib/catalog/attributes";
import { categoryName } from "@/lib/catalog/categories";
import { useLabel } from "@/lib/i18n/labels";
import type { SupplierProfileView } from "@/lib/services/suppliers";
import { formatNumber } from "@/lib/utils/format";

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
    <details className="group rounded-xl border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center gap-4 p-3 [&::-webkit-details-marker]:hidden">
        <ProductVisual imageId={p.imageIds[0] ?? null} categorySlug={p.category.slug} alt={p.name} className="size-14 shrink-0 rounded-lg" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium text-sage-700">{categoryName(p.category, locale)}</p>
          <p className="truncate text-sm font-semibold text-ink">{p.name}</p>
          <p className="mt-0.5 truncate text-[12px] text-muted">
            {tp("moq")} {formatNumber(p.moq, locale)} {unit(p.moqUnit)} · {price(p)}
            {p.leadTimeDays ? ` · ${tc("days", { count: p.leadTimeDays })}` : ""}
          </p>
        </div>
        <Badge tone={p.availability === "AVAILABLE" ? "success" : "sun"}>{availability(p.availability)}</Badge>
        <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="space-y-4 border-t border-line p-4">
        <p className="text-sm leading-relaxed text-bark-700">{p.description}</p>
        <dl className="grid grid-cols-2 gap-3 text-[13px] sm:grid-cols-4">
          <div>
            <dt className="text-muted">{tp("moq")}</dt>
            <dd className="mt-0.5 font-medium">
              {formatNumber(p.moq, locale)} {unit(p.moqUnit)}
            </dd>
          </div>
          <div>
            <dt className="text-muted">{tp("price")}</dt>
            <dd className="mt-0.5 font-medium">{price(p)}</dd>
          </div>
          <div>
            <dt className="text-muted">{tp("leadTime")}</dt>
            <dd className="mt-0.5 font-medium">{p.leadTimeDays ? tc("days", { count: p.leadTimeDays }) : tc("notProvided")}</dd>
          </div>
          <div>
            <dt className="text-muted">{t("monthlyCapacity")}</dt>
            <dd className="mt-0.5 font-medium">
              {p.monthlyCapacity ? `${formatNumber(p.monthlyCapacity, locale)} ${unit(p.capacityUnit)}` : tc("notProvided")}
            </dd>
          </div>
        </dl>
        {p.attributes.length > 0 && (
          <div>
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
    </details>
  );
}
