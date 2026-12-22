import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { categoryName } from "@/lib/catalog/categories";
import { useLabel } from "@/lib/i18n/labels";
import type { SupplierCard as SupplierCardData } from "@/lib/services/suppliers";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";
import { SaveSupplierButton } from "./save-supplier-button";
import { SupplierAvatar } from "./supplier-avatar";

const focusRing =
  "has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-bark-800 has-[a:focus-visible]:ring-offset-2 has-[a:focus-visible]:ring-offset-canvas";

/** Compact directory row: identity + location on the left, MOQ/capacity/products aligned on the right. */
export function SupplierRow({
  supplier,
  save,
}: {
  supplier: SupplierCardData;
  save?: { saved?: boolean; iconOnly?: boolean };
}) {
  const t = useTranslations("Suppliers");
  const tc = useTranslations("Common");
  const unit = useLabel("Units");
  const bizType = useLabel("SupplierBusinessType");
  const locale = useLocale();

  const location = [supplier.city, supplier.province].filter(Boolean).join(", ");
  const category = supplier.categories[0] ? categoryName(supplier.categories[0], locale) : null;
  const moq = supplier.lowestMoq
    ? `${formatNumber(supplier.lowestMoq.value, locale)} ${unit(supplier.lowestMoq.unit)}`
    : tc("notProvided");
  const capacity = supplier.monthlyCapacity
    ? tc("perMonth", {
        value: `${formatNumber(supplier.monthlyCapacity, locale)} ${unit(supplier.capacityUnit)}`,
      })
    : tc("notProvided");

  return (
    <article
      className={cn(
        "group relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2 md:gap-4",
        save
          ? "md:grid-cols-[auto_minmax(0,1fr)_auto_auto]"
          : "md:grid-cols-[auto_minmax(0,1fr)_auto]",
        focusRing,
      )}
    >
      <SupplierAvatar name={supplier.companyName} logoFileId={supplier.logoFileId} className="size-10 rounded-lg text-xs" />

      <div className={cn("min-w-0", save && (save.iconOnly ? "pr-12 md:pr-0" : "pr-20 md:pr-0"))}>
        <h3 className="truncate text-[15px] font-semibold text-ink">
          <Link
            href={`/suppliers/${supplier.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline"
          >
            {supplier.companyName}
          </Link>
        </h3>
        <p className="truncate text-[12px] text-muted">
          {location} · {bizType(supplier.businessType)}
          {category ? ` · ${category}` : ""}
        </p>
        <p className="mt-1 flex flex-wrap gap-x-3 text-[12px] tabular-nums text-bark-700 md:hidden">
          <span>
            {t("lowestMoq")}: {moq}
          </span>
          <span>
            {t("capacity")}: {capacity}
          </span>
        </p>
      </div>

      <dl className="hidden grid-cols-[110px_140px_76px] gap-4 text-right md:grid">
        <div>
          <dt className="text-[10px] uppercase tracking-wide text-muted">{t("lowestMoq")}</dt>
          <dd className="mt-0.5 text-[13px] font-semibold tabular-nums text-ink">{moq}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-wide text-muted">{t("capacity")}</dt>
          <dd className="mt-0.5 text-[13px] font-semibold tabular-nums text-ink">{capacity}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-wide text-muted">{t("productsColumn")}</dt>
          <dd className="mt-0.5 text-[13px] font-semibold tabular-nums text-ink">{supplier.productCount}</dd>
        </div>
      </dl>

      {save && (
        <div className="absolute right-3 top-1/2 z-10 -translate-y-1/2 md:static md:translate-y-0 md:justify-self-end">
          <SaveSupplierButton
            supplierId={supplier.id}
            initialSaved={save.saved ?? false}
            iconOnly={save.iconOnly}
            size="sm"
            className={save.iconOnly ? undefined : "w-auto"}
          />
        </div>
      )}
    </article>
  );
}
