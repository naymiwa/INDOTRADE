import { ArrowRight, Bookmark, FileText, Plus, Search, Send, Store } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { AgentComposer } from "@/components/agent/agent-composer";
import { ActivityList } from "@/components/dashboard/activity-list";
import { RfqStatusBadge } from "@/components/dashboard/status-badges";
import { Panel, PanelEmpty, StatCard } from "@/components/dashboard/widgets";
import { SupplierRow } from "@/components/suppliers/supplier-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, NativeSelect } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Link } from "@/i18n/navigation";
import { requireBuyer } from "@/lib/auth/guards";
import { categoryName } from "@/lib/catalog/categories";
import { countryName } from "@/lib/catalog/regions";
import { getLabel } from "@/lib/i18n/server-labels";
import { getBuyerDashboard, type ActivityItem } from "@/lib/services/dashboard";
import { getCategoriesWithCounts, getSavedSupplierIds, getSupplierFilterOptions, searchSuppliers } from "@/lib/services/suppliers";
import { parseSearch, supplierSearchSchema, toQuery } from "@/lib/validations/search";
import { formatNumber } from "@/lib/utils/format";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("BuyerDashboard"))("metaTitle") };
}

export default async function BuyerDashboardPage({ searchParams }: PageProps<"/[locale]/buyer/dashboard">) {
  const user = await requireBuyer();
  const filters = parseSearch(supplierSearchSchema, await searchParams);
  const [t, tc, td, tsup, locale, unit, data] = await Promise.all([
    getTranslations("BuyerDashboard"),
    getTranslations("Common"),
    getTranslations("Discovery"),
    getTranslations("Suppliers"),
    getLocale(),
    getLabel("Units"),
    getBuyerDashboard(user.buyerProfile.id),
  ]);
  const [result, categories, options, savedIds] = await Promise.all([
    searchSuppliers({ q: filters.q, category: filters.category, province: filters.province, sort: filters.sort, page: filters.page }),
    getCategoriesWithCounts(),
    getSupplierFilterOptions(),
    getSavedSupplierIds(user.buyerProfile.id),
  ]);
  const exploreQuery = { q: filters.q, category: filters.category, province: filters.province, sort: filters.sort };

  const describe = (i: ActivityItem) =>
    i.kind === "quote"
      ? t("act_quote", { supplier: i.party, rfq: i.rfq })
      : i.kind === "rfq"
        ? t("act_rfq", { rfq: i.rfq })
        : t("act_message", { supplier: i.kind === "message" ? i.party : "" });
  const hrefFor = (i: ActivityItem) => (i.kind === "message" ? `/buyer/messages/${i.conversationId}` : `/buyer/rfqs/${i.rfqId}`);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-[30px]">{t("welcome", { name: user.buyerProfile.fullName.split(" ")[0] })}</h1>
          <p className="mt-1 text-muted">{t("subtitle", { company: user.buyerProfile.companyName })}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/buyer/rfqs/new">
              <Plus aria-hidden /> {t("newRfq")}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/products">{t("browseProducts")}</Link>
          </Button>
        </div>
      </div>

      {/* Sourcing agent composer */}
      <AgentComposer />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Send} label={t("statOpenRfqs")} value={data.stats.activeRfqs} href="/buyer/rfqs" />
        <StatCard icon={FileText} label={t("statQuotes")} value={data.stats.quotesToReview} href="/buyer/rfqs" tone="sun" />
        <StatCard icon={Bookmark} label={t("statSaved")} value={data.stats.savedCount} href="/buyer/saved" tone="clay" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title={t("recentRfqs")}
          action={
            <Link href="/buyer/rfqs" className="text-sm font-medium hover:underline">
              {tc("viewAll")}
            </Link>
          }
        >
          {data.recentRfqs.length === 0 ? (
            <PanelEmpty
              action={
                <Button asChild size="sm">
                  <Link href="/buyer/rfqs/new">{t("newRfq")}</Link>
                </Button>
              }
            >
              <span className="block font-medium text-ink">{t("noRfqs")}</span>
              {t("noRfqsText")}
            </PanelEmpty>
          ) : (
            <ul className="-my-2 divide-y divide-line">
              {data.recentRfqs.map((r) => (
                <li key={r.id}>
                  <Link href={`/buyer/rfqs/${r.id}`} className="group flex items-center gap-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium group-hover:underline">{r.title}</p>
                      <p className="text-[13px] text-muted">
                        {formatNumber(r.quantity, locale)} {unit(r.unit)} → {countryName(r.destinationCountry, locale)} · {t("quotesCount", { count: r._count.quotations })}
                      </p>
                    </div>
                    <RfqStatusBadge status={r.status} />
                    <ArrowRight className="size-4 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title={t("activity")}>
          {data.activity.length === 0 ? <PanelEmpty>{t("noActivity")}</PanelEmpty> : <ActivityList items={data.activity} describe={describe} hrefFor={hrefFor} />}
        </Panel>
      </div>

      {/* Suppliers to explore — the find-suppliers experience, inline (no side filters). */}
      <section aria-labelledby="explore-heading">
        <div className="flex items-center justify-between gap-3">
          <h2 id="explore-heading" className="text-[15px] font-semibold">
            {t("recommended")}
          </h2>
          <Link href="/suppliers" className="text-sm font-medium hover:underline">
            {tc("viewAll")}
          </Link>
        </div>

        <form action="" method="get" className="mt-4 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="q" className="sr-only">
            {td("keyword")}
          </label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input id="q" name="q" type="search" defaultValue={filters.q} placeholder={td("keywordPlaceholder")} className="h-11 pl-9" />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <label htmlFor="f-category" className="sr-only">
              {td("category")}
            </label>
            <NativeSelect id="f-category" name="category" defaultValue={filters.category ?? ""} className="h-11">
              <option value="">{td("allCategories")}</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {categoryName(c, locale)}
                </option>
              ))}
            </NativeSelect>
            <label htmlFor="f-province" className="sr-only">
              {td("province")}
            </label>
            <NativeSelect id="f-province" name="province" defaultValue={filters.province ?? ""} className="h-11">
              <option value="">{td("allProvinces")}</option>
              {options.provinces.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </NativeSelect>
            <label htmlFor="sort" className="sr-only">
              {tc("sortBy")}
            </label>
            <NativeSelect id="sort" name="sort" defaultValue={filters.sort ?? "relevance"} className="h-11">
              <option value="relevance">{td("sortRelevance")}</option>
              <option value="name">{td("sortName")}</option>
            </NativeSelect>
            <Button type="submit" size="lg" className="h-11">
              {tc("search")}
            </Button>
          </div>
        </form>

        {result.items.length === 0 ? (
          <EmptyState
            className="mt-4"
            icon={Store}
            title={tsup("emptyTitle")}
            description={tsup("emptyText")}
            action={
              <Button asChild variant="outline">
                <Link href="/buyer/dashboard">{tc("clearFilters")}</Link>
              </Button>
            }
          />
        ) : (
          <div className="mt-3 overflow-hidden rounded-xl border border-line bg-surface">
            <ul className="divide-y divide-line">
              {result.items.map((s) => (
                <li key={s.id}>
                  <SupplierRow supplier={s} save={{ saved: savedIds.has(s.id), iconOnly: true }} />
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.totalPages > 1 && (
          <div className="mt-8">
            <Pagination
              page={result.page}
              totalPages={result.totalPages}
              hrefFor={(p) => `/buyer/dashboard${toQuery(exploreQuery, { page: p })}`}
              labels={{ previous: tc("previous"), next: tc("next"), page: tc("page"), nav: tc("pagination") }}
            />
          </div>
        )}
      </section>
    </div>
  );
}
