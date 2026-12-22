import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { EvidenceBadge } from "@/components/suppliers/evidence-badge";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { useLabel } from "@/lib/i18n/labels";
import type { ReviewRow } from "@/lib/services/document-review";
import { REVIEW_LEVEL, isExpired } from "@/lib/services/evidence";
import { formatDate } from "@/lib/utils/format";

/** Documents as links to their review page. */
export function ReviewList({ rows }: { rows: ReviewRow[] }) {
  const t = useTranslations("Admin");
  const te = useTranslations("Evidence");
  const docType = useLabel("DocType");
  const locale = useLocale();
  return (
    <ul className="-my-2 divide-y divide-line">
      {rows.map((d) => (
        <li key={d.id}>
          <Link href={`/admin/documents/${d.id}`} className="group flex items-center gap-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium group-hover:underline">{d.name}</p>
              <p className="text-[13px] text-muted">
                {d.supplier.companyName} · {docType(d.type)} · {t("uploadedOn", { date: formatDate(d.createdAt, locale) })}
              </p>
              <p className="mt-1.5 flex flex-wrap gap-1.5">
                <EvidenceBadge level={REVIEW_LEVEL[d.reviewStatus]} />
                {isExpired(d.expiryDate) && <Badge tone="error">{te("expired")}</Badge>}
              </p>
            </div>
            <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
