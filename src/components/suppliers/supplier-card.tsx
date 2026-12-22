/* eslint-disable @next/next/no-img-element -- served from our own /api/files route */
import { ArrowRight, Factory, MapPin, PackageCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { categoryName } from "@/lib/catalog/categories";
import { categoryPhoto } from "@/lib/catalog/photos";
import { useLabel } from "@/lib/i18n/labels";
import type { SupplierCard as SupplierCardData } from "@/lib/services/suppliers";
import { formatNumber } from "@/lib/utils/format";
import { EvidenceBadge } from "./evidence-badge";
import { SaveSupplierButton } from "./save-supplier-button";
import { SupplierAvatar } from "./supplier-avatar";

/** Rich supplier card for the landing page: product banner, facts and evidence. */
export function SupplierCard({
  supplier,
  save,
}: {
  supplier: SupplierCardData;
  save?: { saved?: boolean };
}) {
  const t = useTranslations("Suppliers");
  const tc = useTranslations("Common");
  const unit = useLabel("Units");
  const cert = useLabel("Certification");
  const bizType = useLabel("SupplierBusinessType");
  const locale = useLocale();

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-pop)]">
      {/* Banner: a product photo that fades out into the card. */}
      <div className="h-36 shrink-0 sm:h-40">
        <img
          src={supplier.coverFileId ? `/api/files/${supplier.coverFileId}` : categoryPhoto(supplier.categories[0]?.slug ?? "other-products")}
          alt=""
          loading="lazy"
          className="size-full object-cover [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
        />
      </div>
      <div className="relative -mt-9 flex flex-1 flex-col px-5 pb-5">
        <header className="flex items-end justify-between gap-3">
          <SupplierAvatar
            name={supplier.companyName}
            logoFileId={supplier.logoFileId}
            className="size-14 rounded-2xl border-2 border-surface text-base shadow-[var(--shadow-card)]"
          />
          {save && (
            <SaveSupplierButton
              supplierId={supplier.id}
              initialSaved={save.saved ?? false}
              size="sm"
              className="relative z-10 w-auto"
            />
          )}
        </header>
        <div className="mt-3 min-w-0">
          <h3 className="text-[17px] font-semibold leading-snug text-ink">
            <Link
              href={`/suppliers/${supplier.slug}`}
              className="after:absolute after:inset-0 focus-visible:outline-none group-focus-within:underline"
            >
              {supplier.companyName}
            </Link>
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-[13px] text-muted">
            <MapPin className="size-3.5" aria-hidden />
            {[supplier.city, supplier.province]
              .filter(Boolean)
              .join(", ")} · {bizType(supplier.businessType)}
          </p>
        </div>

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
            <dd className="mt-0.5 font-medium text-ink">
              {supplier.lowestMoq
                ? `${formatNumber(supplier.lowestMoq.value, locale)} ${unit(supplier.lowestMoq.unit)}`
                : tc("notProvided")}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-muted">
              <Factory className="size-3.5" aria-hidden /> {t("capacity")}
            </dt>
            <dd className="mt-0.5 font-medium text-ink">
              {supplier.monthlyCapacity
                ? tc("perMonth", {
                    value: `${formatNumber(supplier.monthlyCapacity, locale)} ${unit(supplier.capacityUnit)}`,
                  })
                : tc("notProvided")}
            </dd>
          </div>
        </dl>

        {/* Certifications in one row, with the call to action full width below. */}
        <footer className="relative mt-auto flex flex-col gap-3 pt-3">
          {supplier.certifications.length > 0 && (
            <ul className="flex flex-wrap items-center gap-x-2 gap-y-1" aria-label={t("documents")}>
              {supplier.certifications.slice(0, 2).map((c) => (
                <li key={c.key} className="flex items-center gap-1 whitespace-nowrap text-xs text-bark-700">
                  <span className="font-medium">{cert(c.key)}</span>
                  <EvidenceBadge level={c.level} className="px-1.5 py-0 text-[11px]" />
                </li>
              ))}
            </ul>
          )}
          <span className="inline-flex w-full items-center justify-center gap-1 rounded-full bg-sage-100 px-3 py-1.5 text-sm font-semibold text-sage-800 transition-colors group-hover:bg-sage-600 group-hover:text-white">
            {tc("viewProfile")}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </footer>
      </div>
    </article>
  );
}
