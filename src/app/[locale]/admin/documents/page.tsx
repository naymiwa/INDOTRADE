import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ReviewList } from "@/components/admin/review-list";
import { PageHeader } from "@/components/ui/page-header";
import { StatusTabs } from "@/components/workspace/status-tabs";
import { requireAdmin } from "@/lib/auth/guards";
import { listForReview, reviewCounts } from "@/lib/services/document-review";
import { REVIEW_STATUSES } from "@/lib/validations/admin";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Admin"))("title") };
}

export default async function AdminDocumentsPage({ searchParams }: PageProps<"/[locale]/admin/documents">) {
  await requireAdmin();
  const query = (await searchParams).status;
  const status = REVIEW_STATUSES.find((s) => s === query) ?? "UPLOADED";
  const [t, counts, rows] = await Promise.all([getTranslations("Admin"), reviewCounts(), listForReview(status)]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("privateNote")} />
      <StatusTabs
        label={t("tabs")}
        base="/admin/documents"
        current={status}
        tabs={REVIEW_STATUSES.map((s) => ({ key: s, label: t(`tab_${s}`), count: counts[s] }))}
      />
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        {rows.length ? <ReviewList rows={rows} /> : <p className="text-sm text-muted">{status === "UPLOADED" ? t("noWaiting") : t("emptyTab")}</p>}
      </section>
    </div>
  );
}
