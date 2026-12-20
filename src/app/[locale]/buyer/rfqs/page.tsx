import { ArrowRight, FileText, Plus, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { RfqStatusBadge } from "@/components/dashboard/status-badges";
import { FlashToast } from "@/components/workspace/flash-toast";
import { StatusTabs } from "@/components/workspace/status-tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "@/i18n/navigation";
import { requireBuyer } from "@/lib/auth/guards";
import { countryName } from "@/lib/catalog/regions";
import { categoryVisual } from "@/lib/catalog/visuals";
import { getLabel } from "@/lib/i18n/server-labels";
import { listBuyerRfqs, type RfqFilter } from "@/lib/services/rfqs";
import { formatDate, formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("BuyerRfqs"))("metaTitle") };
}

const FILTERS: RfqFilter[] = ["all", "active", "DRAFT", "ACCEPTED", "CLOSED"];

export default async function BuyerRfqsPage(props: PageProps<"/[locale]/buyer/rfqs">) {
  const user = await requireBuyer();
  const sp = await props.searchParams;
  const filter = FILTERS.find((f) => f === sp.status) ?? "all";
  const [t, tst, tc, locale, unit, data] = await Promise.all([
    getTranslations("BuyerRfqs"),
    getTranslations("RfqStatus"),
    getTranslations("Common"),
    getLocale(),
    getLabel("Units"),
    listBuyerRfqs(user.buyerProfile.id, filter),
  ]);
  const newButton = (
    <Button asChild>
      <Link href="/buyer/rfqs/new">
        <Plus aria-hidden /> {t("new")}
      </Link>
    </Button>
  );

  return (
    <div className="space-y-6">
      <FlashToast message={sp.notice === "deleted" ? t("deletedToast") : null} />
      <PageHeader title={t("title")} actions={data.counts.all > 0 ? newButton : undefined} />
      {data.counts.all === 0 ? (
        <EmptyState icon={FileText} title={t("emptyTitle")} description={t("emptyText")} action={newButton} />
      ) : (
        <>
          <StatusTabs
            label={t("filterLabel")}
            base="/buyer/rfqs"
            current={filter}
            tabs={FILTERS.map((f) => ({ key: f, label: f === "all" ? tc("all") : f === "active" ? t("active") : tst(f), count: data.counts[f] }))}
          />
          {data.rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">{t("noneInFilter")}</p>
          ) : (
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
              {data.rows.map((r) => {
                const { icon: Icon, tint, ink } = categoryVisual(r.category.slug);
                return (
                  <li key={r.id}>
                    <Link
                      href={`/buyer/rfqs/${r.id}`}
                      className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-pop)]"
                    >
                      <span className={cn("hidden size-12 shrink-0 place-items-center rounded-xl sm:grid", tint, ink)}>
                        <Icon className="size-6" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <RfqStatusBadge status={r.status} />
                          {r.origin === "AGENT" && (
                            <Badge tone="sage">
                              <Sparkles aria-hidden /> {t("fromAgent")}
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 truncate font-semibold group-hover:underline">{r.title}</p>
                        <p className="truncate text-[13px] text-muted">
                          {formatNumber(r.quantity, locale)} {unit(r.unit)} → {countryName(r.destinationCountry, locale)}
                          {r.deliveryDate && ` · ${t("by", { date: formatDate(r.deliveryDate, locale) })}`}
                        </p>
                      </div>
                      <span className="hidden items-center gap-1.5 text-sm font-semibold sm:flex" title={t("quotesLabel", { count: r._count.quotations })}>
                        <FileText className="size-4 text-muted" aria-hidden />
                        {r._count.quotations}
                        <span className="sr-only">{t("quotesLabel", { count: r._count.quotations })}</span>
                      </span>
                      <ArrowRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
