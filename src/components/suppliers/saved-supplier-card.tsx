import { ArrowRight, Factory, MapPin, PackageCheck, Send } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { categoryName } from "@/lib/catalog/categories";
import { useLabel } from "@/lib/i18n/labels";
import type { SupplierCard as SupplierCardData } from "@/lib/services/suppliers";
import { formatNumber } from "@/lib/utils/format";
import { EvidenceBadge } from "./evidence-badge";
import { SaveSupplierButton } from "./save-supplier-button";
import { SupplierAvatar } from "./supplier-avatar";

/** Saved-supplier variant: compact save control at the top and a stacked CTA footer. */
export function SavedSupplierCard({ supplier }: { supplier: SupplierCardData }) {
  const t = useTranslations("Suppliers");
  const ts = useTranslations("SavedSuppliers");
  const tc = useTranslations("Common");
  const unit = useLabel("Units");
  const cert = useLabel("Certification");
  const bizType = useLabel("SupplierBusinessType");
  const locale = useLocale();

  const moq = supplier.lowestMoq
    ? `${formatNumber(supplier.lowestMoq.value, locale)} ${unit(supplier.lowestMoq.unit)}`
    : tc("notProvided");
  const capacity = supplier.monthlyCapacity
    ? tc("perMonth", {
        value: `${formatNumber(supplier.monthlyCapacity, locale)} ${unit(supplier.capacityUnit)}`,
      })
    : tc("notProvided");

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-pop)]">
      <header className="flex items-center justify-between gap-3 p-5 pb-0">
        <SupplierAvatar
          name={supplier.companyName}
          logoFileId={supplier.logoFileId}
          className="size-12 rounded-2xl text-base"
        />
        <SaveSupplierButton supplierId={supplier.id} initialSaved size="sm" className="w-auto" />
      </header>

      <div className="mt-3 flex flex-1 flex-col p-5 pt-0">
        <h3 className="text-[17px] font-semibold leading-snug text-ink">
          <Link href={`/suppliers/${supplier.slug}`} className="hover:underline focus-visible:outline-none focus-visible:underline">
            {supplier.companyName}
          </Link>
        </h3>
        <p className="mt-0.5 flex items-center gap-1 text-[13px] text-muted">
          <MapPin className="size-3.5" aria-hidden />
          {[supplier.city, supplier.province]
            .filter(Boolean)
            .join(", ")} · {bizType(supplier.businessType)}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {supplier.categories.slice(0, 3).map((c) => (
            <Badge key={c.slug} tone="sage">
              {categoryName(c, locale)}
            </Badge>
          ))}
        </div>

        {supplier.description && (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-bark-700">
            {supplier.description}
          </p>
        )}

        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-[13px]">
          <div>
            <dt className="flex items-center gap-1 text-muted">
              <PackageCheck className="size-3.5" aria-hidden /> {t("lowestMoq")}
            </dt>
            <dd className="mt-0.5 font-medium text-ink">{moq}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-muted">
              <Factory className="size-3.5" aria-hidden /> {t("capacity")}
            </dt>
            <dd className="mt-0.5 font-medium text-ink">{capacity}</dd>
          </div>
        </dl>

        <footer className="relative mt-auto flex flex-col gap-5 pt-3">
          {supplier.certifications.length > 0 && (
            <ul
              className="flex flex-nowrap items-center gap-x-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              aria-label={t("documents")}
            >
              {supplier.certifications.slice(0, 2).map((c) => (
                <li key={c.key} className="flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] text-bark-700">
                  <span className="font-medium">{cert(c.key)}</span>
                  <EvidenceBadge level={c.level} className="px-1.5 py-0 text-[10px]" />
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-col gap-3">
            <span className="inline-flex w-full items-center justify-center gap-1 rounded-full bg-sage-600 px-3 py-1.5 text-sm font-semibold text-white">
              {tc("viewProfile")}
              <ArrowRight className="size-4" aria-hidden />
            </span>
            <Button asChild size="sm" className="w-full rounded-full">
              <Link href={`/buyer/rfqs/new?supplier=${supplier.slug}`}>
                <Send aria-hidden /> {ts("requestQuote")}
              </Link>
            </Button>
          </div>
        </footer>
      </div>
    </article>
  );
}
