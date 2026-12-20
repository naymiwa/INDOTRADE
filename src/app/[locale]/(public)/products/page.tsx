import { PackageSearch, Search } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { AmountWithUnit, FilterGroup, SelectFilter } from "@/components/discovery/filter-controls";
import { FilterShell } from "@/components/discovery/filter-shell";
import { ProductCard } from "@/components/products/product-card";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, NativeSelect } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Link } from "@/i18n/navigation";
import { categoryName } from "@/lib/catalog/categories";
import { UNITS } from "@/lib/catalog/options";
import { getLabel } from "@/lib/i18n/server-labels";
import { getProductFilterOptions, searchProducts } from "@/lib/services/products";
import { getCategoriesWithCounts } from "@/lib/services/suppliers";
import { parseSearch, productSearchSchema, toQuery } from "@/lib/validations/search";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Products");
  return { title: t("metaTitle"), description: t("description") };
}

export default async function ProductsPage({ searchParams }: PageProps<"/[locale]/products">) {
  const filters = parseSearch(productSearchSchema, await searchParams);
  const [t, td, tc, locale, unit] = await Promise.all([
    getTranslations("Products"),
    getTranslations("Discovery"),
    getTranslations("Common"),
    getLocale(),
    getLabel("Units"),
  ]);
  const [result, categories, options] = await Promise.all([searchProducts(filters), getCategoriesWithCounts(), getProductFilterOptions()]);
  const activeCount = Object.entries(filters).filter(([k, v]) => !["q", "page", "sort"].includes(k) && v !== undefined).length;

  return (
    <Container className="py-10 md:py-14">
      <PageHeader title={t("title")} description={t("description")} />

      <form action="" method="get" className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside aria-label={tc("filters")}>
          <FilterShell activeCount={activeCount}>
            <div className="space-y-5 rounded-2xl border border-line bg-surface p-5">
              <FilterGroup label={td("category")} htmlFor="f-category">
                <SelectFilter
                  id="f-category"
                  name="category"
                  value={filters.category}
                  placeholder={td("allCategories")}
                  options={categories.map((c) => ({ value: c.slug, label: `${categoryName(c, locale)} (${c.productCount})` }))}
                />
              </FilterGroup>
              <FilterGroup label={td("origin")} htmlFor="f-province">
                <SelectFilter id="f-province" name="province" value={filters.province} placeholder={td("allProvinces")} options={options.provinces.map((p) => ({ value: p, label: p }))} />
              </FilterGroup>
              <FilterGroup label={td("supplier")} htmlFor="f-supplier">
                <SelectFilter
                  id="f-supplier"
                  name="supplier"
                  value={filters.supplier}
                  placeholder={td("allSuppliers")}
                  options={options.suppliers.map((s) => ({ value: s.slug, label: s.companyName }))}
                />
              </FilterGroup>
              <FilterGroup label={td("moq")} htmlFor="f-moq" hint={td("unitRequired")}>
                <AmountWithUnit
                  id="f-moq"
                  name="moqMax"
                  unitName="moqUnit"
                  value={filters.moqMax}
                  unit={filters.moqUnit}
                  placeholder={td("moqPlaceholder")}
                  unitPlaceholder={td("unit")}
                  units={UNITS.map((u) => ({ value: u, label: unit(u) }))}
                />
              </FilterGroup>
              <div className="flex gap-2 pt-1">
                <Button type="submit" className="flex-1">
                  {tc("applyFilters")}
                </Button>
                {activeCount > 0 && (
                  <Button asChild variant="ghost">
                    <Link href="/products">{tc("clearFilters")}</Link>
                  </Button>
                )}
              </div>
            </div>
          </FilterShell>
        </aside>

        <section aria-labelledby="results-heading" className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="q" className="sr-only">
              {td("keyword")}
            </label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <Input id="q" name="q" type="search" defaultValue={filters.q} placeholder={td("keywordPlaceholder")} className="h-11 pl-9" />
            </div>
            <div className="flex gap-2">
              <label htmlFor="sort" className="sr-only">
                {tc("sortBy")}
              </label>
              <NativeSelect id="sort" name="sort" defaultValue={filters.sort ?? "relevance"} className="h-11 flex-1 sm:w-auto sm:flex-none">
                <option value="relevance">{td("sortRelevance")}</option>
                <option value="name">{td("sortName")}</option>
                <option value="moq">{td("sortMoq")}</option>
              </NativeSelect>
              <Button type="submit" size="lg" className="h-11">
                {tc("search")}
              </Button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <h2 id="results-heading" className="text-sm font-semibold text-muted" aria-live="polite">
              {tc("results", { count: result.total })}
            </h2>
            <p className="text-xs text-muted">{t("indicativeNote")}</p>
          </div>

          {result.items.length === 0 ? (
            <EmptyState
              className="mt-4"
              icon={PackageSearch}
              title={t("emptyTitle")}
              description={t("emptyText")}
              action={
                <Button asChild variant="outline">
                  <Link href="/products">{tc("clearFilters")}</Link>
                </Button>
              }
            />
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {result.items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          <div className="mt-8">
            <Pagination
              page={result.page}
              totalPages={result.totalPages}
              hrefFor={(p) => `/products${toQuery(filters, { page: p })}`}
              labels={{ previous: tc("previous"), next: tc("next"), page: tc("page"), nav: tc("pagination") }}
            />
          </div>
          {result.items.some((p) => p.isDemo) && (
            <Alert tone="info" className="mt-8">
              {tc("demoNotice")}
            </Alert>
          )}
        </section>
      </form>
    </Container>
  );
}
