import { FileText, Lock } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Table, Td, Th } from "@/components/ui/table";
import { useLabel } from "@/lib/i18n/labels";
import { isExpired, type EvidenceLevel } from "@/lib/services/evidence";
import type { SupplierProfileView } from "@/lib/services/suppliers";
import { formatDate } from "@/lib/utils/format";
import { EvidenceBadge } from "./evidence-badge";

const levelOf: Record<string, EvidenceLevel> = { VERIFIED: "verified", REVIEWED: "reviewed", REJECTED: "rejected", UPLOADED: "uploaded" };

/** Document metadata with its review status; files open only for allowed viewers. */
export function DocumentsTable({ documents, canOpenBuyerFiles }: { documents: SupplierProfileView["documents"]; canOpenBuyerFiles: boolean }) {
  const t = useTranslations("SupplierProfile");
  const docType = useLabel("DocType");
  const locale = useLocale();

  return (
    <Table>
      <thead>
        <tr>
          <Th>{t("docName")}</Th>
          <Th>{t("issuer")}</Th>
          <Th>{t("expiry")}</Th>
          <Th>{t("status")}</Th>
          <Th className="text-right">
            <span className="sr-only">{t("open")}</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {documents.map((d) => {
          const canOpen = d.visibility === "PUBLIC" || canOpenBuyerFiles;
          return (
            <tr key={d.id}>
              <Td>
                <p className="font-medium">{d.name}</p>
                <p className="text-xs text-muted">
                  {docType(d.type)} · {t(`visibility_${d.visibility}`)}
                </p>
              </Td>
              <Td className="text-bark-700">{d.issuer ?? "—"}</Td>
              <Td className="whitespace-nowrap">
                {d.expiryDate ? <span className={isExpired(d.expiryDate) ? "text-error" : undefined}>{formatDate(d.expiryDate, locale)}</span> : "—"}
              </Td>
              <Td>
                <EvidenceBadge level={levelOf[d.reviewStatus]} />
                {d.verificationSource && <p className="mt-1 text-xs text-muted">{d.verificationSource}</p>}
              </Td>
              <Td className="text-right">
                {canOpen ? (
                  <a href={`/api/files/${d.fileId}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-medium underline-offset-4 hover:underline">
                    <FileText className="size-4" aria-hidden /> {t("open")}
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-muted">
                    <Lock className="size-3.5" aria-hidden /> {t("signInToOpen")}
                  </span>
                )}
              </Td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}
