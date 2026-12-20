import { ArrowRight, Bookmark, FileText, Plus, Search, Send, Store } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { ActivityList } from "@/components/dashboard/activity-list";
import { RfqStatusBadge } from "@/components/dashboard/status-badges";
import { Panel, PanelEmpty, StatCard } from "@/components/dashboard/widgets";
import { SupplierAvatar } from "@/components/suppliers/supplier-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { requireBuyer } from "@/lib/auth/guards";
import { countryName } from "@/lib/catalog/regions";
import { getLabel } from "@/lib/i18n/server-labels";
import { getBuyerDashboard, type ActivityItem } from "@/lib/services/dashboard";
import { formatNumber } from "@/lib/utils/format";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("BuyerDashboard"))("metaTitle") };
}

export default async function BuyerDashboardPage() {
  const user = await requireBuyer();
  const [t, tc, locale, unit, data] = await Promise.all([
    getTranslations("BuyerDashboard"),
    getTranslations("Common"),
    getLocale(),
    getLabel("Units"),
    getBuyerDashboard(user.buyerProfile.id),
  ]);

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

      {/* Sourcing search */}
      <form action={`/${locale}/suppliers`} method="get" role="search" className="rounded-2xl border border-line bg-[linear-gradient(120deg,#F5F8EC,#FFF3D9)] p-5 md:p-6">
        <label htmlFor="dash-q" className="text-[15px] font-semibold">
          {t("searchTitle")}
        </label>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="dash-q"
              name="q"
              type="search"
              placeholder={(await getTranslations("Home"))("searchPlaceholder")}
              className="h-11 w-full rounded-[10px] border border-line-strong bg-surface pl-9 pr-3 text-sm focus-visible:border-bark-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sun-400/70"
            />
          </div>
          <Button type="submit" variant="dark" size="lg" className="h-11">
            {t("browseSuppliers")}
          </Button>
        </div>
      </form>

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

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title={t("savedSuppliers")}
          action={
            data.saved.length > 0 && (
              <Link href="/buyer/saved" className="text-sm font-medium hover:underline">
                {tc("viewAll")}
              </Link>
            )
          }
        >
          {data.saved.length === 0 ? <PanelEmpty>{t("noSaved")}</PanelEmpty> : <SupplierList items={data.saved} demoLabel={tc("demo")} />}
        </Panel>
        <Panel title={t("recommended")}>
          <p className="-mt-1 mb-3 text-xs text-muted">{data.recommended.basedOnHistory ? t("recommendedNote") : t("recommendedNoteNew")}</p>
          {data.recommended.items.length === 0 ? (
            <PanelEmpty
              action={
                <Button asChild size="sm" variant="outline">
                  <Link href="/suppliers">
                    <Store aria-hidden /> {t("browseSuppliers")}
                  </Link>
                </Button>
              }
            >
              {t("noSaved")}
            </PanelEmpty>
          ) : (
            <SupplierList items={data.recommended.items} demoLabel={tc("demo")} />
          )}
        </Panel>
      </div>
    </div>
  );
}

function SupplierList({ items, demoLabel }: { items: { id: string; slug: string; companyName: string; province: string; logoFileId: string | null; isDemo: boolean }[]; demoLabel: string }) {
  return (
    <ul className="-my-2 divide-y divide-line">
      {items.map((s) => (
        <li key={s.id}>
          <Link href={`/suppliers/${s.slug}`} className="group flex items-center gap-3 py-2.5">
            <SupplierAvatar name={s.companyName} logoFileId={s.logoFileId} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium group-hover:underline">{s.companyName}</p>
              <p className="text-xs text-muted">{s.province}</p>
            </div>
            {s.isDemo && <Badge tone="demo">{demoLabel}</Badge>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
