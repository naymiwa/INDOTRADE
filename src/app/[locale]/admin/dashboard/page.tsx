import { BadgeCheck, FileCheck2, FileX2, Hourglass } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ReviewList } from "@/components/admin/review-list";
import { Panel, PanelEmpty, StatCard } from "@/components/dashboard/widgets";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "@/i18n/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { listForReview, recentDecisions, reviewCounts } from "@/lib/services/document-review";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Admin"))("metaTitle") };
}

export default async function AdminDashboardPage() {
  await requireAdmin();
  const [t, tc, counts, waiting, recent] = await Promise.all([
    getTranslations("Admin"),
    getTranslations("Common"),
    reviewCounts(),
    listForReview("UPLOADED", 5),
    recentDecisions(),
  ]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Hourglass} label={t("statWaiting")} value={counts.UPLOADED} href="/admin/documents" tone="sun" />
        <StatCard icon={FileCheck2} label={t("statReviewed")} value={counts.REVIEWED} href="/admin/documents?status=REVIEWED" />
        <StatCard icon={BadgeCheck} label={t("statVerified")} value={counts.VERIFIED} href="/admin/documents?status=VERIFIED" />
        <StatCard icon={FileX2} label={t("statRejected")} value={counts.REJECTED} href="/admin/documents?status=REJECTED" tone="clay" />
      </div>

      <section aria-labelledby="steps-title" className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <h2 id="steps-title" className="text-[15px] font-semibold">
          {t("stepsTitle")}
        </h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {([1, 2, 3] as const).map((n) => (
            <li key={n}>
              <p className="text-sm font-semibold">{t(`step${n}Title`)}</p>
              <p className="mt-0.5 text-[13px] leading-snug text-muted">{t(`step${n}Text`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title={t("waiting")}
          action={
            <Link href="/admin/documents" className="text-sm font-medium hover:underline">
              {tc("viewAll")}
            </Link>
          }
        >
          {waiting.length ? <ReviewList rows={waiting} /> : <PanelEmpty>{t("noWaiting")}</PanelEmpty>}
        </Panel>
        <Panel title={t("recent")}>{recent.length ? <ReviewList rows={recent} /> : <PanelEmpty>{t("noRecent")}</PanelEmpty>}</Panel>
      </div>
    </div>
  );
}
