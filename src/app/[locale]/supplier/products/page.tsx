import { Package, Plus } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { ProductVisual } from "@/components/products/product-visual";
import { FlashToast } from "@/components/workspace/flash-toast";
import { ProductActions } from "@/components/workspace/product-actions";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "@/i18n/navigation";
import { requireSupplier } from "@/lib/auth/guards";
import { categoryName } from "@/lib/catalog/categories";
import { getLabel } from "@/lib/i18n/server-labels";
import { listOwnProducts } from "@/lib/services/supplier-workspace";
import { formatMoney, formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("SupplierProducts"))("metaTitle") };
}

const FILTERS = ["all", "PUBLISHED", "DRAFT"] as const;

export default async function SupplierProductsPage(props: PageProps<"/[locale]/supplier/products">) {
  const user = await requireSupplier();
  const sp = await props.searchParams;
  const filter = FILTERS.find((f) => f === sp.status) ?? "all";
  const [t, tc, tp, tst, locale, unit, products] = await Promise.all([
    getTranslations("SupplierProducts"),
    getTranslations("Common"),
    getTranslations("Products"),
    getTranslations("Status"),
    getLocale(),
    getLabel("Units"),
    listOwnProducts(user.supplierProfile.id),
  ]);
  const savedId = typeof sp.saved === "string" ? sp.saved : null;
  const shown = filter === "all" ? products : products.filter((p) => p.status === filter);
  const count = (f: (typeof FILTERS)[number]) => (f === "all" ? products.length : products.filter((p) => p.status === f).length);
  const price = (p: (typeof products)[number]) =>
    p.priceMin === null
      ? tp("priceOnRequest")
      : `${formatMoney(p.priceMin, p.currency, locale)}${p.priceMax && p.priceMax !== p.priceMin ? `–${formatMoney(p.priceMax, p.currency, locale)}` : ""} / ${unit(p.priceUnit)}`;

  const addButton = (
    <Button asChild>
      <Link href="/supplier/products/new">
        <Plus aria-hidden /> {t("add")}
      </Link>
    </Button>
  );

  return (
    <div className="space-y-6">
      <FlashToast message={savedId ? t("savedToast") : null} />
      <PageHeader title={t("title")} description={t("description")} actions={products.length > 0 ? addButton : undefined} />

      {user.supplierProfile.status !== "PUBLISHED" && products.length > 0 && (
        <Alert tone="warning">
          {t("profileDraft")}{" "}
          <Link href="/supplier/profile" className="font-semibold underline underline-offset-2">
            {t("goProfile")}
          </Link>
        </Alert>
      )}

      {products.length === 0 ? (
        <EmptyState icon={Package} title={t("emptyTitle")} description={t("emptyText")} action={addButton} />
      ) : (
        <>
          <nav aria-label={t("filterLabel")} className="flex gap-1 overflow-x-auto">
            {FILTERS.map((f) => (
              <Link
                key={f}
                href={f === "all" ? "/supplier/products" : `/supplier/products?status=${f}`}
                aria-current={filter === f ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  filter === f ? "bg-bark-800 text-white" : "text-bark-700 hover:bg-surface-2",
                )}
              >
                {f === "all" ? tc("all") : tst(f)} <span className={filter === f ? "text-sun-400" : "text-muted"}>{count(f)}</span>
              </Link>
            ))}
          </nav>

          <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
            {shown.map((p) => (
              <li
                key={p.id}
                className={cn(
                  "flex flex-col gap-4 rounded-2xl border bg-surface p-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-center",
                  p.id === savedId ? "border-sage-400 ring-2 ring-sage-200" : "border-line",
                )}
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <ProductVisual
                    imageId={p.images[0]?.fileId ?? null}
                    categorySlug={p.category.slug}
                    alt=""
                    noImageLabel=""
                    className="w-24 shrink-0 rounded-xl [&>span]:hidden"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={p.status === "PUBLISHED" ? "success" : "neutral"}>{tst(p.status)}</Badge>
                      {p.isDemo && <Badge tone="demo">{tc("demo")}</Badge>}
                    </div>
                    <Link href={`/supplier/products/${p.id}/edit`} className="mt-1 block truncate font-semibold hover:underline">
                      {p.name}
                    </Link>
                    <p className="truncate text-[13px] text-muted">
                      {categoryName(p.category, locale)} · MOQ {formatNumber(p.moq, locale)} {unit(p.moqUnit)} · {price(p)}
                    </p>
                  </div>
                </div>
                <ProductActions id={p.id} name={p.name} published={p.status === "PUBLISHED"} />
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p className="py-8 text-center text-sm text-muted">{t("noneInFilter")}</p>}
        </>
      )}
    </div>
  );
}
