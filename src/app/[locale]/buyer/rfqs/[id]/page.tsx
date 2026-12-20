import { Clock, Hourglass, Inbox, Sparkles, TrendingDown } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { InviteStatusBadge, QuotationStatusBadge, RfqStatusBadge } from "@/components/dashboard/status-badges";
import { RfqTimeline } from "@/components/rfq/rfq-timeline";
import { EvidenceBadge } from "@/components/suppliers/evidence-badge";
import { SupplierAvatar } from "@/components/suppliers/supplier-avatar";
import { FlashToast } from "@/components/workspace/flash-toast";
import { CloseRfqButton, DraftRfqActions, QuoteDecision } from "@/components/workspace/rfq-actions";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "@/i18n/navigation";
import { requireBuyer } from "@/lib/auth/guards";
import { categoryName } from "@/lib/catalog/categories";
import { countryName } from "@/lib/catalog/regions";
import { getLabel } from "@/lib/i18n/server-labels";
import { compareQuotations, getBuyerRfq } from "@/lib/services/rfqs";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { ACTIVE_RFQ_STATUSES } from "@/lib/validations/rfq";

export async function generateMetadata(props: PageProps<"/[locale]/buyer/rfqs/[id]">): Promise<Metadata> {
  const user = await requireBuyer();
  const rfq = await getBuyerRfq(user.buyerProfile.id, (await props.params).id);
  return { title: rfq?.title ?? "RFQ" };
}

const levelOf = { none: "missing", uploaded: "uploaded", reviewed: "reviewed", verified: "verified" } as const;

export default async function BuyerRfqDetailPage(props: PageProps<"/[locale]/buyer/rfqs/[id]">) {
  const user = await requireBuyer();
  const { id } = await props.params;
  const sp = await props.searchParams;
  const found = await getBuyerRfq(user.buyerProfile.id, id);
  if (!found) notFound();
  const rfq = found;

  const [t, tc, tn, locale, unit, cert] = await Promise.all([
    getTranslations("RfqDetail"),
    getTranslations("Common"),
    getTranslations("AppNav"),
    getLocale(),
    getLabel("Units"),
    getLabel("Certification"),
  ]);
  const active = (ACTIVE_RFQ_STATUSES as readonly string[]).includes(rfq.status);
  const { sameCurrency, lowest, fastest } = compareQuotations(rfq.quotations);
  const money = (v: number, c: string) => formatMoney(v, c, locale);
  const messageHref = (supplierId: string, slug: string) => {
    const c = rfq.conversations.find((x) => x.supplierId === supplierId);
    return c ? `/buyer/messages/${c.id}` : `/buyer/messages/new?supplier=${slug}&rfq=${rfq.id}`;
  };
  const notice = sp.notice === "submitted" ? t("submittedToast", { count: rfq.invites.length }) : sp.notice === "draft" ? t("draftToast") : null;

  const rows: { label: string; cell: (q: (typeof rfq.quotations)[number]) => React.ReactNode }[] = [
    {
      label: t("unitPrice"),
      cell: (q) => (
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-base font-semibold">{money(q.unitPrice, q.currency)}</span>
          <span className="text-muted">/ {unit(rfq.unit)}</span>
          {q.id === lowest && (
            <Badge tone="success">
              <TrendingDown aria-hidden /> {t("lowest")}
            </Badge>
          )}
        </span>
      ),
    },
    { label: t("estTotal", { quantity: formatNumber(rfq.quantity, locale), unit: unit(rfq.unit) }), cell: (q) => <span className="font-medium">{money(q.unitPrice * rfq.quantity, q.currency)}</span> },
    {
      label: t("leadTime"),
      cell: (q) => (
        <span className="flex flex-wrap items-center gap-1.5">
          {tc("days", { count: q.leadTimeDays })}
          {q.id === fastest && (
            <Badge tone="sun">
              <Clock aria-hidden /> {t("fastest")}
            </Badge>
          )}
        </span>
      ),
    },
    { label: t("moq"), cell: (q) => (q.moq ? `${formatNumber(q.moq, locale)} ${unit(rfq.unit)}` : "—") },
    { label: t("available"), cell: (q) => (q.availableQuantity ? `${formatNumber(q.availableQuantity, locale)} ${unit(rfq.unit)}` : "—") },
    { label: t("incoterms"), cell: (q) => q.incoterms ?? "—" },
    { label: t("payment"), cell: (q) => q.paymentTerms },
    {
      label: t("validUntil"),
      cell: (q) => (
        <span className={cn(q.validUntil < new Date() && "text-error")}>
          {formatDate(q.validUntil, locale)}
          {q.validUntil < new Date() && ` · ${t("expired")}`}
        </span>
      ),
    },
    {
      label: t("evidence"),
      cell: (q) => (
        <div className="space-y-1">
          <EvidenceBadge level={levelOf[q.evidence]} />
          {rfq.requiredCertifications.length > 0 && (
            <ul className="flex flex-wrap gap-1">
              {rfq.requiredCertifications.map((c) => (
                <li key={c}>
                  <Badge tone={q.certifications.includes(c) ? "sage" : "outline"}>
                    {cert(c)} {q.certifications.includes(c) ? "✓" : "?"}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      ),
    },
    { label: t("notes"), cell: (q) => <span className="text-[13px] leading-relaxed text-bark-700">{q.notes ?? "—"}</span> },
  ];

  return (
    <div className="space-y-6">
      <FlashToast message={notice} />
      <Breadcrumbs label={tc("breadcrumb")} items={[{ label: tn("rfqs"), href: "/buyer/rfqs" }, { label: rfq.title }]} />
      <PageHeader
        eyebrow={
          <div className="flex flex-wrap gap-1.5">
            <RfqStatusBadge status={rfq.status} />
            {rfq.origin === "AGENT" && (
              <Badge tone="sage">
                <Sparkles aria-hidden /> {t("fromAgent")}
              </Badge>
            )}
          </div>
        }
        title={rfq.title}
        description={`${formatNumber(rfq.quantity, locale)} ${unit(rfq.unit)} · ${rfq.productName} → ${countryName(rfq.destinationCountry, locale)}`}
        actions={rfq.status === "DRAFT" ? <DraftRfqActions id={rfq.id} title={rfq.title} /> : active ? <CloseRfqButton id={rfq.id} /> : undefined}
      />

      <Card className="p-4 md:p-5">
        <RfqTimeline status={rfq.status} />
      </Card>

      {rfq.status === "DRAFT" && <Alert tone="warning">{t("draftNote")}</Alert>}

      <div className="space-y-6">
        <section aria-labelledby="quotes-title" className="min-w-0 space-y-3">
          <div className="flex items-end justify-between gap-3">
            <h2 id="quotes-title" className="text-lg font-semibold">
              {t("quotations", { count: rfq.quotations.length })}
            </h2>
            {rfq.quotations.length > 1 && !sameCurrency && <p className="text-[13px] text-muted">{t("mixedCurrency")}</p>}
          </div>

          {rfq.quotations.length === 0 ? (
            <EmptyState
              icon={rfq.status === "DRAFT" ? Inbox : Hourglass}
              title={rfq.status === "DRAFT" ? t("noQuotesDraft") : t("noQuotesTitle")}
              description={rfq.status === "DRAFT" ? undefined : t("noQuotesText", { count: rfq.invites.length })}
            />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <caption className="sr-only">{t("compareCaption")}</caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-40 p-4 text-left align-bottom text-[12px] font-medium uppercase tracking-wide text-muted">
                      {t("supplier")}
                    </th>
                    {rfq.quotations.map((q) => (
                      <th key={q.id} scope="col" className={cn("min-w-52 border-l border-line p-4 text-left align-top font-normal", q.status === "ACCEPTED" && "bg-success-soft/60", q.status === "SHORTLISTED" && "bg-sun-100/50")}>
                        <div className="flex items-center gap-2.5">
                          <SupplierAvatar name={q.supplier.companyName} logoFileId={q.supplier.logoFileId} className="size-9 text-xs" />
                          <div className="min-w-0">
                            <Link href={`/suppliers/${q.supplier.slug}`} className="block truncate font-semibold hover:underline">
                              {q.supplier.companyName}
                            </Link>
                            <span className="text-[12px] text-muted">{q.supplier.province}</span>
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          <QuotationStatusBadge status={q.status} />
                          {q.supplier.isDemo && <Badge tone="demo">{tc("demo")}</Badge>}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.label} className="border-t border-line">
                      <th scope="row" className="p-4 text-left align-top text-[13px] font-medium text-muted">
                        {row.label}
                      </th>
                      {rfq.quotations.map((q) => (
                        <td key={q.id} className={cn("border-l border-line p-4 align-top", q.status === "ACCEPTED" && "bg-success-soft/60", q.status === "SHORTLISTED" && "bg-sun-100/50")}>
                          {row.cell(q)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="border-t border-line">
                    <th scope="row" className="p-4 text-left align-top text-[13px] font-medium text-muted">
                      {t("decision")}
                    </th>
                    {rfq.quotations.map((q) => (
                      <td key={q.id} className="border-l border-line p-4 align-top">
                        <QuoteDecision id={q.id} supplier={q.supplier.companyName} status={q.status} canDecide={active} messageHref={messageHref(q.supplier.id, q.supplier.slug)} />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
          {rfq.quotations.length > 0 && <p className="text-[12px] leading-relaxed text-muted">{t("compareNote")}</p>}
        </section>

        <aside className="grid items-start gap-4 md:grid-cols-2">
          <Card className="p-5">
            <h2 className="text-[15px] font-semibold">{t("request")}</h2>
            <dl className="mt-3 grid gap-3 text-sm">
              {[
                [t("category"), categoryName(rfq.category, locale)],
                [t("quantity"), `${formatNumber(rfq.quantity, locale)} ${unit(rfq.unit)}`],
                [t("destination"), countryName(rfq.destinationCountry, locale)],
                [t("deliveryDate"), rfq.deliveryDate ? formatDate(rfq.deliveryDate, locale) : tc("notProvided")],
                [t("packaging"), rfq.packaging ?? tc("notProvided")],
                [t("certifications"), rfq.requiredCertifications.length ? rfq.requiredCertifications.map((c) => cert(c)).join(", ") : t("none")],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[12px] text-muted">{k}</dt>
                  <dd className="mt-0.5">{v}</dd>
                </div>
              ))}
              <div>
                <dt className="text-[12px] text-muted">{t("specifications")}</dt>
                <dd className="mt-0.5 whitespace-pre-line leading-relaxed">{rfq.specifications}</dd>
              </div>
              {rfq.notes && (
                <div>
                  <dt className="text-[12px] text-muted">{t("notes")}</dt>
                  <dd className="mt-0.5 whitespace-pre-line leading-relaxed">{rfq.notes}</dd>
                </div>
              )}
            </dl>
          </Card>

          <Card className="p-5">
            <h2 className="text-[15px] font-semibold">{rfq.status === "DRAFT" ? t("selectedSuppliers") : t("sentTo", { count: rfq.invites.length })}</h2>
            <p className="mt-0.5 text-[12px] text-muted">{rfq.visibility === "CATEGORY" ? t("viaCategory") : t("viaInvite")}</p>
            {rfq.invites.length === 0 ? (
              <p className="mt-3 text-sm text-muted">{t("noInvitesYet")}</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {rfq.invites.map((i) => (
                  <li key={i.id} className="flex items-center gap-2.5 py-2">
                    <SupplierAvatar name={i.supplier.companyName} logoFileId={i.supplier.logoFileId} className="size-8 text-[11px]" />
                    <Link href={`/suppliers/${i.supplier.slug}`} className="min-w-0 flex-1 truncate text-sm hover:underline">
                      {i.supplier.companyName}
                    </Link>
                    {rfq.status !== "DRAFT" && <InviteStatusBadge status={i.status} />}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}
