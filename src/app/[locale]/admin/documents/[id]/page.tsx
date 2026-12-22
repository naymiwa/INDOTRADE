/* eslint-disable @next/next/no-img-element -- documents are served from our own /api/files route */
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ReviewForm } from "@/components/admin/review-form";
import { Panel } from "@/components/dashboard/widgets";
import { EvidenceBadge } from "@/components/suppliers/evidence-badge";
import { Alert } from "@/components/ui/alert";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Link } from "@/i18n/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { getLabel } from "@/lib/i18n/server-labels";
import { getForReview } from "@/lib/services/document-review";
import { REVIEW_LEVEL, isExpired } from "@/lib/services/evidence";
import { formatDate } from "@/lib/utils/format";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Admin"))("title") };
}

export default async function AdminDocumentPage({ params }: PageProps<"/[locale]/admin/documents/[id]">) {
  await requireAdmin();
  const doc = await getForReview((await params).id);
  if (!doc) notFound();
  const [t, tc, locale, docType, cert] = await Promise.all([
    getTranslations("Admin"),
    getTranslations("Common"),
    getLocale(),
    getLabel("DocType"),
    getLabel("Certification"),
  ]);
  const expired = isExpired(doc.expiryDate);
  const src = `/api/files/${doc.fileId}`;
  const date = (d: Date | null) => (d ? formatDate(d, locale) : null);
  const facts: [string, React.ReactNode][] = [
    [t("supplier"), `${doc.supplier.companyName}, ${doc.supplier.province}`],
    [t("type"), docType(doc.type)],
    [t("claim"), doc.certification ? cert(doc.certification) : null],
    [t("issuer"), doc.issuer],
    [t("number"), doc.documentNumber],
    [t("issueDate"), date(doc.issueDate)],
    [t("expiryDate"), date(doc.expiryDate)],
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs label={tc("breadcrumb")} items={[{ label: t("title"), href: "/admin/documents" }, { label: doc.name }]} />
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{doc.name}</h1>
        <EvidenceBadge level={REVIEW_LEVEL[doc.reviewStatus]} />
      </div>
      {expired && doc.expiryDate && <Alert tone="warning">{t("expiredWarning", { date: formatDate(doc.expiryDate, locale) })}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Panel
          title={t("file")}
          className="lg:self-start"
          action={
            <a href={src} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-sm font-medium hover:underline">
              {t("openFile")} <ArrowUpRight className="size-4" aria-hidden />
            </a>
          }
        >
          {doc.file.mimeType === "application/pdf" ? (
            <iframe src={src} title={doc.name} className="h-[60vh] w-full rounded-xl border border-line bg-surface-2 lg:h-[75vh]" />
          ) : (
            <img src={src} alt={doc.name} className="max-h-[75vh] w-full rounded-xl border border-line object-contain" />
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title={t("details")}>
            <dl className="space-y-2.5 text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-medium">{value ?? <span className="font-normal text-muted">{tc("notProvided")}</span>}</dd>
                </div>
              ))}
            </dl>
            {doc.supplier.status === "PUBLISHED" ? (
              <Link href={`/suppliers/${doc.supplier.slug}`} className="mt-4 inline-block text-sm font-medium underline underline-offset-4">
                {t("viewSupplier")}
              </Link>
            ) : (
              <p className="mt-4 text-[13px] text-muted">{t("draftSupplier")}</p>
            )}
            <div className="mt-4 rounded-xl bg-surface-2 p-3 text-[13px]">
              <p className="font-semibold">{t("whereToCheck")}</p>
              <p className="mt-0.5 text-bark-700">{t(`check_${doc.type}`)}</p>
            </div>
          </Panel>

          <Panel title={t("decision")}>
            {doc.reviewedAt && doc.reviewedBy && (
              <div className="mb-4 text-[13px] text-muted">
                <p>{t("decidedBy", { email: doc.reviewedBy.email, date: formatDate(doc.reviewedAt, locale) })}</p>
                {(doc.rejectionReason ?? doc.verificationSource) && <p className="mt-0.5 text-ink">{doc.rejectionReason ?? doc.verificationSource}</p>}
              </div>
            )}
            <ReviewForm documentId={doc.id} expired={expired} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
