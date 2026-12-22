import { Search, Store } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { AmountWithUnit, FilterGroup, SelectFilter } from "@/components/discovery/filter-controls";
import { FilterShell } from "@/components/discovery/filter-shell";
import { SupplierRow } from "@/components/suppliers/supplier-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, NativeSelect } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/lib/auth/guards";
import { categoryName } from "@/lib/catalog/categories";
import { CERTIFICATIONS, UNITS } from "@/lib/catalog/options";
import { getLabel } from "@/lib/i18n/server-labels";
import { getCategoriesWithCounts, getSavedSupplierIds, getSupplierFilterOptions, searchSuppliers } from "@/lib/services/suppliers";
import { parseSearch, supplierSearchSchema, toQuery } from "@/lib/validations/search";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Suppliers");
  return { title: t("metaTitle"), description: t("description") };
}

export default async function SuppliersPage({ searchParams }: PageProps<"/[locale]/suppliers">) {
  const user = await requireUser();
  const filters = parseSearch(supplierSearchSchema, await searchParams);
  const [t, td, tc, locale, cert, unit] = await Promise.all([
    getTranslations("Suppliers"),
    getTranslations("Discovery"),
    getTranslations("Common"),
    getLocale(),
    getLabel("Certification"),
    getLabel("Units"),
  ]);
  const [result, categories, options] = await Promise.all([
    searchSuppliers(filters),
    getCategoriesWithCounts(),
    getSupplierFilterOptions(),
  ]);

  const activeCount = Object.entries(filters).filter(([k, v]) => !["q", "page", "sort"].includes(k) && v !== undefined).length;
  const units = UNITS.map((u) => ({ value: u, label: unit(u) }));
  const savedIds = user.buyerProfile ? await getSavedSupplierIds(user.buyerProfile.id) : new Set<string>();

  return (
    <>
      <PageHeader title={t("title")} />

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
                  options={categories.map((c) => ({ value: c.slug, label: categoryName(c, locale) }))}
                />
              </FilterGroup>
              <FilterGroup label={td("province")} htmlFor="f-province">
                <SelectFilter
                  id="f-province"
                  name="province"
                  value={filters.province}
                  placeholder={td("allProvinces")}
                  options={options.provinces.map((p) => ({ value: p, label: p }))}
                />
              </FilterGroup>
              <FilterGroup label={td("certification")} htmlFor="f-cert" hint={td("certificationHint")}>
                <SelectFilter
                  id="f-cert"
                  name="certification"
                  value={filters.certification}
                  placeholder={td("anyCertification")}
                  options={CERTIFICATIONS.map((c) => ({ value: c, label: cert(c) }))}
                />
              </FilterGroup>
              <FilterGroup label={td("evidence")} htmlFor="f-evidence">
                <SelectFilter
                  id="f-evidence"
                  name="evidence"
                  value={filters.evidence}
                  placeholder={td("evidenceAny")}
                  options={[
                    { value: "documented", label: td("evidenceDocumented") },
                    { value: "reviewed", label: td("evidenceReviewed") },
                  ]}
                />
              </FilterGroup>
              <FilterGroup label={td("moq")} htmlFor="f-moq" hint={td("unitRequired")}>
                <AmountWithUnit id="f-moq" name="moqMax" unitName="moqUnit" value={filters.moqMax} unit={filters.moqUnit} placeholder={td("moqPlaceholder")} unitPlaceholder={td("unit")} units={units} />
              </FilterGroup>
              <FilterGroup label={td("capacity")} htmlFor="f-cap">
                <AmountWithUnit id="f-cap" name="capacityMin" unitName="capacityUnit" value={filters.capacityMin} unit={filters.capacityUnit} placeholder={td("moqPlaceholder")} unitPlaceholder={td("unit")} units={units} />
              </FilterGroup>
              <div className="flex gap-2 pt-1">
                <Button type="submit" className="flex-1">
                  {tc("applyFilters")}
                </Button>
                {activeCount > 0 && (
                  <Button asChild variant="ghost">
                    <Link href="/suppliers">{tc("clearFilters")}</Link>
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
              </NativeSelect>
              <Button type="submit" size="lg" className="h-11">
                {tc("search")}
              </Button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <h2 id="results-heading" className="text-sm font-semibold text-muted" aria-live="polite">
              {tc("results", { count: result.total })}
            </h2>
          </div>

          {result.items.length === 0 ? (
            <EmptyState
              className="mt-4"
              icon={Store}
              title={t("emptyTitle")}
              description={t("emptyText")}
              action={
                <Button asChild variant="outline">
                  <Link href="/suppliers">{tc("clearFilters")}</Link>
                </Button>
              }
            />
          ) : (
            <div className="mt-4 overflow-hidden rounded-xl border border-line bg-surface">
              <ul className="divide-y divide-line">
                {result.items.map((s) => (
                  <li key={s.id}>
                    <SupplierRow
                      supplier={s}
                      save={user.role === "BUYER" ? { saved: savedIds.has(s.id), iconOnly: true } : undefined}
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8">
            <Pagination
              page={result.page}
              totalPages={result.totalPages}
              hrefFor={(p) => `/suppliers${toQuery(filters, { page: p })}`}
              labels={{ previous: tc("previous"), next: tc("next"), page: tc("page"), nav: tc("pagination") }}
            />
          </div>
        </section>
      </form>
    </>
  );
}
