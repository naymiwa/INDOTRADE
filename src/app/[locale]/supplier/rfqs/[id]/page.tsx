import { Building2, CheckCircle2, MessageSquare, XCircle } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { InviteStatusBadge, QuotationStatusBadge, RfqStatusBadge } from "@/components/dashboard/status-badges";
import { DeclineInviteButton, QuotationForm } from "@/components/forms/quotation-form";
import { EvidenceBadge } from "@/components/suppliers/evidence-badge";
import { Alert } from "@/components/ui/alert";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "@/i18n/navigation";
import { requireSupplier } from "@/lib/auth/guards";
import { categoryName } from "@/lib/catalog/categories";
import { countryName } from "@/lib/catalog/regions";
import { db } from "@/lib/db";
import { getLabel } from "@/lib/i18n/server-labels";
import { certificationEvidence } from "@/lib/services/evidence";
import { getSupplierRfq } from "@/lib/services/rfqs";
import { formatDate, formatNumber } from "@/lib/utils/format";
import { ACTIVE_RFQ_STATUSES } from "@/lib/validations/rfq";

export async function generateMetadata(props: PageProps<"/[locale]/supplier/rfqs/[id]">): Promise<Metadata> {
  const user = await requireSupplier();
  const data = await getSupplierRfq(user.supplierProfile.id, (await props.params).id);
  return { title: data?.rfq.title ?? "RFQ" };
}

export default async function SupplierRfqDetailPage(props: PageProps<"/[locale]/supplier/rfqs/[id]">) {
  const user = await requireSupplier();
  const { id } = await props.params;
  // No invite for this supplier (or still a buyer draft) → 404.
  const data = await getSupplierRfq(user.supplierProfile.id, id);
  if (!data) notFound();
  const { rfq, invite, quotation } = data;

  const [t, tc, tn, locale, unit, cert, bizType, profile] = await Promise.all([
    getTranslations("SupplierRfq"),
    getTranslations("Common"),
    getTranslations("AppNav"),
    getLocale(),
    getLabel("Units"),
    getLabel("Certification"),
    getLabel("BuyerBusinessType"),
    db.supplierProfile.findUniqueOrThrow({
      where: { id: user.supplierProfile.id },
      select: { declaredCertifications: true, documents: { select: { id: true, certification: true, reviewStatus: true, expiryDate: true } } },
    }),
  ]);
  const active = (ACTIVE_RFQ_STATUSES as readonly string[]).includes(rfq.status);
  const evidence = certificationEvidence(profile.declaredCertifications, profile.documents);
  const unitLabel = unit(rfq.unit);
  const conversationHref = rfq.conversations[0] ? `/supplier/messages/${rfq.conversations[0].id}` : `/supplier/messages/new?rfq=${rfq.id}`;
  const canQuote = active && invite.status !== "DECLINED" && (!quotation || ["SUBMITTED", "SHORTLISTED", "WITHDRAWN"].includes(quotation.status));

  return (
    <div className="space-y-6">
      <Breadcrumbs label={tc("breadcrumb")} items={[{ label: tn("incomingRfqs"), href: "/supplier/rfqs" }, { label: rfq.title }]} />
      <PageHeader
        eyebrow={
          <div className="flex flex-wrap gap-1.5">
            {quotation ? <QuotationStatusBadge status={quotation.status} /> : <InviteStatusBadge status={invite.status} />}
            {!active && <RfqStatusBadge status={rfq.status} />}
          </div>
        }
        title={rfq.title}
        description={`${formatNumber(rfq.quantity, locale)} ${unitLabel} · ${rfq.productName} → ${countryName(rfq.destinationCountry, locale)}`}
        actions={
          <Button asChild variant="outline">
            <Link href={conversationHref}>
              <MessageSquare aria-hidden /> {t("messageBuyer")}
            </Link>
          </Button>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="min-w-0 space-y-4">
          <Card className="flex items-center gap-3 p-4">
            <span className="grid size-11 place-items-center rounded-xl bg-sage-100 text-sage-800">
              <Building2 className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{rfq.buyer.companyName}</p>
              <p className="text-[13px] text-muted">
                {bizType(rfq.buyer.businessType)} · {countryName(rfq.buyer.country, locale)}
              </p>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-[15px] font-semibold">{t("request")}</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              {[
                [t("category"), categoryName(rfq.category, locale)],
                [t("quantity"), `${formatNumber(rfq.quantity, locale)} ${unitLabel}`],
                [t("destination"), countryName(rfq.destinationCountry, locale)],
                [t("deliveryDate"), rfq.deliveryDate ? formatDate(rfq.deliveryDate, locale) : tc("notProvided")],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[12px] text-muted">{k}</dt>
                  <dd className="mt-0.5 font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <dl className="mt-4 grid gap-3 border-t border-line pt-4 text-sm">
              <div>
                <dt className="text-[12px] text-muted">{t("specifications")}</dt>
                <dd className="mt-0.5 whitespace-pre-line leading-relaxed">{rfq.specifications}</dd>
              </div>
              {rfq.packaging && (
                <div>
                  <dt className="text-[12px] text-muted">{t("packaging")}</dt>
                  <dd className="mt-0.5">{rfq.packaging}</dd>
                </div>
              )}
              {rfq.notes && (
                <div>
                  <dt className="text-[12px] text-muted">{t("notes")}</dt>
                  <dd className="mt-0.5 whitespace-pre-line leading-relaxed">{rfq.notes}</dd>
                </div>
              )}
            </dl>
          </Card>

          {rfq.requiredCertifications.length > 0 && (
            <Card className="p-5">
              <h2 className="text-[15px] font-semibold">{t("requiredCerts")}</h2>
              <p className="mt-0.5 text-[13px] text-muted">{t("requiredCertsHint")}</p>
              <ul className="mt-3 divide-y divide-line">
                {rfq.requiredCertifications.map((c) => {
                  const ev = evidence.find((e) => e.key === c);
                  return (
                    <li key={c} className="flex items-center justify-between gap-3 py-2 text-sm">
                      <span className="font-medium">{cert(c)}</span>
                      <EvidenceBadge level={ev ? ev.level : "missing"} />
                    </li>
                  );
                })}
              </ul>
              {rfq.requiredCertifications.some((c) => !evidence.find((e) => e.key === c && e.level !== "declared")) && (
                <Link href="/supplier/documents" className="mt-2 inline-block text-[13px] font-semibold underline underline-offset-2">
                  {t("addEvidence")}
                </Link>
              )}
            </Card>
          )}
        </div>

        <Card className="p-5 md:p-6">
          {quotation?.status === "ACCEPTED" ? (
            <div className="flex gap-3">
              <CheckCircle2 className="size-6 shrink-0 text-success" aria-hidden />
              <div>
                <h2 className="font-semibold">{t("wonTitle")}</h2>
                <p className="mt-1 text-sm text-muted">{t("wonText")}</p>
              </div>
            </div>
          ) : !canQuote ? (
            <div className="flex gap-3">
              <XCircle className="size-6 shrink-0 text-muted" aria-hidden />
              <div>
                <h2 className="font-semibold">{invite.status === "DECLINED" ? t("declinedTitle") : quotation?.status === "DECLINED" ? t("notSelectedTitle") : t("closedTitle")}</h2>
                <p className="mt-1 text-sm text-muted">{invite.status === "DECLINED" ? t("declinedText") : t("closedText")}</p>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{quotation && quotation.status !== "WITHDRAWN" ? t("yourQuote") : t("prepareQuote")}</h2>
                  <p className="mt-0.5 text-[13px] text-muted">{t("quoteHint")}</p>
                </div>
                {invite.status === "PENDING" && !quotation && <DeclineInviteButton rfqId={rfq.id} />}
              </div>
              {quotation?.status === "WITHDRAWN" && <Alert tone="info" className="mb-4">{t("withdrawnNote")}</Alert>}
              <QuotationForm
                rfqId={rfq.id}
                unitLabel={unitLabel}
                hasQuote={!!quotation && quotation.status !== "WITHDRAWN"}
                canWithdraw={!!quotation && quotation.status !== "WITHDRAWN"}
                initial={{
                  unitPrice: quotation ? String(quotation.unitPrice) : "",
                  currency: quotation?.currency ?? "USD",
                  moq: quotation?.moq ? String(quotation.moq) : "",
                  availableQuantity: quotation?.availableQuantity ? String(quotation.availableQuantity) : "",
                  leadTimeDays: quotation ? String(quotation.leadTimeDays) : "",
                  paymentTerms: quotation?.paymentTerms ?? "",
                  incoterms: quotation?.incoterms ?? "FOB",
                  validUntil: quotation ? quotation.validUntil.toISOString().slice(0, 10) : "",
                  notes: quotation?.notes ?? "",
                }}
              />
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
