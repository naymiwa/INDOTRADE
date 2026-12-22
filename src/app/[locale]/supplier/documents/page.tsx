import { ChevronRight, FileImage, FileText, FolderOpen } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { DocumentUploadDialog } from "@/components/forms/document-upload-form";
import { EvidenceBadge } from "@/components/suppliers/evidence-badge";
import { DocumentActions } from "@/components/workspace/document-actions";
import { VISIBILITY_ICONS } from "@/components/workspace/visibility-icons";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireSupplier } from "@/lib/auth/guards";
import { getLabel } from "@/lib/i18n/server-labels";
import { certificationEvidence, isExpired } from "@/lib/services/evidence";
import { getOwnProfile, listOwnDocuments } from "@/lib/services/supplier-workspace";
import { formatDate } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("SupplierDocuments"))("metaTitle") };
}

const levelOf = { UPLOADED: "uploaded", REVIEWED: "reviewed", VERIFIED: "verified", REJECTED: "rejected" } as const;
const LADDER = ["declared", "uploaded", "reviewed", "verified"] as const;

export default async function SupplierDocumentsPage() {
  const user = await requireSupplier();
  const [t, te, locale, docType, cert, docs, profile] = await Promise.all([
    getTranslations("SupplierDocuments"),
    getTranslations("Evidence"),
    getLocale(),
    getLabel("DocType"),
    getLabel("Certification"),
    listOwnDocuments(user.supplierProfile.id),
    getOwnProfile(user.supplierProfile.id),
  ]);
  // Declared claims that no document backs up yet.
  const unbacked = certificationEvidence(profile.declaredCertifications, docs).filter((c) => c.level === "declared");

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} actions={<DocumentUploadDialog />} />

      {/* Evidence ladder: where a claim stands, and who can move it up */}
      <section aria-labelledby="ladder-title" className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <h2 id="ladder-title" className="text-[15px] font-semibold">
          {t("ladderTitle")}
        </h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-4">
          {LADDER.map((level, i) => (
            <li key={level} className="relative flex items-start gap-3 sm:flex-col">
              <div className="flex items-center gap-2">
                <EvidenceBadge level={level} />
                {i < LADDER.length - 1 && <ChevronRight className="hidden size-4 text-subtle sm:block" aria-hidden />}
              </div>
              <p className="text-[13px] leading-snug text-muted">
                {te(`${level}Help`)}
                <span className={cn("mt-1 block text-[12px] font-medium", level === "uploaded" || level === "declared" ? "text-sage-700" : "text-subtle")}>
                  {t(`who_${level}`)}
                </span>
              </p>
            </li>
          ))}
        </ol>
      </section>

      {unbacked.length > 0 && (
        <section className="rounded-2xl border border-sun-300 bg-sun-100/50 p-4" aria-labelledby="unbacked-title">
          <h2 id="unbacked-title" className="text-sm font-semibold">
            {t("unbackedTitle")}
          </h2>
          <p className="mt-0.5 text-[13px] text-bark-700">{t("unbackedText")}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {unbacked.map((c) => (
              <li key={c.key}>
                <Badge tone="outline">{cert(c.key)}</Badge>
              </li>
            ))}
          </ul>
        </section>
      )}

      {docs.length === 0 ? (
        <EmptyState icon={FolderOpen} title={t("emptyTitle")} description={t("emptyText")} action={<DocumentUploadDialog />} />
      ) : (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
          {docs.map((d) => {
            const VisIcon = VISIBILITY_ICONS[d.visibility];
            const expired = isExpired(d.expiryDate);
            const Icon = d.file.mimeType === "application/pdf" ? FileText : FileImage;
            return (
              <li key={d.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] lg:flex-row lg:items-center">
                <div className="flex min-w-0 flex-1 gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sage-50 text-sage-700">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate font-semibold">{d.name}</p>
                      <EvidenceBadge level={levelOf[d.reviewStatus]} />
                      {expired && <Badge tone="error">{te("expired")}</Badge>}
                    </div>
                    <p className="mt-0.5 text-[13px] text-muted">
                      {[
                        docType(d.type),
                        d.certification ? t("backs", { claim: cert(d.certification) }) : null,
                        d.issuer,
                        d.documentNumber ? `No. ${d.documentNumber}` : null,
                        d.expiryDate ? t("expires", { date: formatDate(d.expiryDate, locale) }) : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[12px] text-bark-700">
                      <VisIcon className="size-3.5" aria-hidden /> {t(`visHelp_${d.visibility}`)}
                    </p>
                    {d.reviewStatus === "REJECTED" && d.rejectionReason && (
                      <p className="mt-1.5 text-[13px] text-error">{t("rejectionReason", { reason: d.rejectionReason })}</p>
                    )}
                    {d.verificationSource && <p className="mt-1.5 text-[13px] text-sage-800">{t("checkedWith", { source: d.verificationSource })}</p>}
                  </div>
                </div>
                <DocumentActions id={d.id} fileId={d.fileId} name={d.name} visibility={d.visibility} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
