import { ArrowRight, Inbox } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { InviteStatusBadge, QuotationStatusBadge, RfqStatusBadge } from "@/components/dashboard/status-badges";
import { StatusTabs } from "@/components/workspace/status-tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "@/i18n/navigation";
import { requireSupplier } from "@/lib/auth/guards";
import { countryName } from "@/lib/catalog/regions";
import { categoryVisual } from "@/lib/catalog/visuals";
import { getLabel } from "@/lib/i18n/server-labels";
import { listSupplierInvites, type InviteFilter } from "@/lib/services/rfqs";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("SupplierRfqs"))("metaTitle") };
}

const FILTERS: InviteFilter[] = ["all", "PENDING", "ACCEPTED", "DECLINED"];

export default async function SupplierRfqsPage(props: PageProps<"/[locale]/supplier/rfqs">) {
  const user = await requireSupplier();
  const sp = await props.searchParams;
  const filter = FILTERS.find((f) => f === sp.status) ?? "all";
  const [t, ti, tc, locale, unit, data] = await Promise.all([
    getTranslations("SupplierRfqs"),
    getTranslations("InviteStatus"),
    getTranslations("Common"),
    getLocale(),
    getLabel("Units"),
    listSupplierInvites(user.supplierProfile.id, filter),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />
      {data.counts.all === 0 ? (
        <EmptyState
          icon={Inbox}
          title={t("emptyTitle")}
          description={user.supplierProfile.status === "PUBLISHED" ? t("emptyText") : t("emptyDraft")}
        />
      ) : (
        <>
          <StatusTabs
            label={t("filterLabel")}
            base="/supplier/rfqs"
            current={filter}
            tabs={FILTERS.map((f) => ({ key: f, label: f === "all" ? tc("all") : ti(f), count: data.counts[f] }))}
          />
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
            {data.rows.map((r) => {
              const { icon: Icon, tint, ink } = categoryVisual(r.rfq.category.slug);
              return (
                <li key={r.rfq.id}>
                  <Link
                    href={`/supplier/rfqs/${r.rfq.id}`}
                    className={cn(
                      "group flex items-center gap-4 rounded-2xl border bg-surface p-4 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-pop)]",
                      r.status === "PENDING" && !r.quotation ? "border-sun-300" : "border-line",
                    )}
                  >
                    <span className={cn("hidden size-12 shrink-0 place-items-center rounded-xl sm:grid", tint, ink)}>
                      <Icon className="size-6" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap gap-1.5">
                        {r.quotation ? <QuotationStatusBadge status={r.quotation.status} /> : <InviteStatusBadge status={r.status} />}
                        {r.rfq.status === "ACCEPTED" || r.rfq.status === "CLOSED" ? <RfqStatusBadge status={r.rfq.status} /> : null}
                      </div>
                      <p className="mt-1 truncate font-semibold group-hover:underline">{r.rfq.title}</p>
                      <p className="truncate text-[13px] text-muted">
                        {r.rfq.buyer.companyName} · {formatNumber(r.rfq.quantity, locale)} {unit(r.rfq.unit)} → {countryName(r.rfq.destinationCountry, locale)}
                        {r.rfq.deliveryDate && ` · ${t("by", { date: formatDate(r.rfq.deliveryDate, locale) })}`}
                      </p>
                    </div>
                    {r.quotation && (
                      <p className="hidden text-right text-sm font-semibold sm:block">
                        {formatMoney(r.quotation.unitPrice, r.quotation.currency, locale)}
                        <span className="block text-[12px] font-normal text-muted">/ {unit(r.rfq.unit)}</span>
                      </p>
                    )}
                    <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
          {data.rows.length === 0 && <p className="py-10 text-center text-sm text-muted">{t("noneInFilter")}</p>}
        </>
      )}
    </div>
  );
}
