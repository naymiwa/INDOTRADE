import { ArrowRight, FileText, Folder, Inbox, Package, Plus } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { ActivityList } from "@/components/dashboard/activity-list";
import { InviteStatusBadge } from "@/components/dashboard/status-badges";
import { Panel, PanelEmpty, StatCard } from "@/components/dashboard/widgets";
import { ProductVisual } from "@/components/products/product-visual";
import { EvidenceBadge } from "@/components/suppliers/evidence-badge";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { requireSupplier } from "@/lib/auth/guards";
import { countryName } from "@/lib/catalog/regions";
import { getLabel } from "@/lib/i18n/server-labels";
import { getSupplierDashboard, type ActivityItem } from "@/lib/services/dashboard";
import { formatNumber } from "@/lib/utils/format";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("SupplierDashboard"))("metaTitle") };
}

const levelOf = { UPLOADED: "uploaded", REVIEWED: "reviewed", VERIFIED: "verified", REJECTED: "rejected" } as const;

export default async function SupplierDashboardPage() {
  const user = await requireSupplier();
  const [t, tc, tp, ts, tst, locale, unit, data] = await Promise.all([
    getTranslations("SupplierDashboard"),
    getTranslations("Common"),
    getTranslations("SupplierProfile"),
    getTranslations("Products"),
    getTranslations("Status"),
    getLocale(),
    getLabel("Units"),
    getSupplierDashboard(user.supplierProfile.id),
  ]);

  const describe = (i: ActivityItem) =>
    i.kind === "invite" ? t("act_invite", { rfq: i.rfq, buyer: i.party }) : i.kind === "quote" ? t("act_quote", { rfq: i.rfq }) : t("act_message", { buyer: i.kind === "message" ? i.party : "" });
  const hrefFor = (i: ActivityItem) => (i.kind === "message" ? `/supplier/messages/${i.conversationId}` : `/supplier/rfqs/${"rfqId" in i ? i.rfqId : ""}`);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-[30px]">{t("welcome", { name: user.supplierProfile.contactName.split(" ")[0] })}</h1>
          <p className="mt-1 text-muted">{user.supplierProfile.companyName}</p>
        </div>
        <Button asChild>
          <Link href="/supplier/products/new">
            <Plus aria-hidden /> {t("addProduct")}
          </Link>
        </Button>
      </div>

      {/* Profile completion */}
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] md:p-6" aria-labelledby="completion-title">
        <div className="flex flex-col gap-5 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div
              className="relative grid size-20 shrink-0 place-items-center rounded-full"
              style={{ background: `conic-gradient(#ABC270 ${data.completion.percent * 3.6}deg, #F3F1E9 0deg)` }}
              role="img"
              aria-label={`${data.completion.percent}%`}
            >
              <span className="grid size-[64px] place-items-center rounded-full bg-surface text-lg font-semibold">{data.completion.percent}%</span>
            </div>
            <div>
              <h2 id="completion-title" className="font-semibold">
                {t("completion")}
              </h2>
              <p className={data.profile.status === "PUBLISHED" ? "text-sm text-success" : "text-sm text-warning"}>
                {data.profile.status === "PUBLISHED" ? t("statusPublished") : t("statusDraft")}
              </p>
            </div>
          </div>
          <div className="flex-1 md:border-l md:border-line md:pl-6">
            {data.completion.missing.length === 0 ? (
              <p className="text-sm text-bark-700">{t("completionDone")}</p>
            ) : (
              <>
                <p className="text-sm text-muted">{t("completionText")}</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {data.completion.missing.map((m) => (
                    <li key={m}>
                      <Badge tone="warning">{tp(`missing_${m}`)}</Badge>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <Button asChild variant={data.completion.missing.length ? "dark" : "outline"}>
            <Link href="/supplier/profile">{t("completeProfile")}</Link>
          </Button>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Inbox} label={t("statPending")} value={data.stats.pendingInvites} href="/supplier/rfqs" tone="sun" />
        <StatCard icon={FileText} label={t("statQuoted")} value={data.stats.quotedCount} href="/supplier/rfqs" />
        <StatCard icon={Package} label={t("statProducts")} value={data.stats.products} href="/supplier/products" tone="clay" />
        <StatCard icon={Folder} label={t("statDocuments")} value={data.stats.documents} href="/supplier/documents" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title={t("incoming")}
          action={
            <Link href="/supplier/rfqs" className="text-sm font-medium hover:underline">
              {tc("viewAll")}
            </Link>
          }
        >
          {data.invites.length === 0 ? (
            <PanelEmpty>{t("noIncoming")}</PanelEmpty>
          ) : (
            <ul className="-my-2 divide-y divide-line">
              {data.invites.map((i) => (
                <li key={i.rfq.id}>
                  <Link href={`/supplier/rfqs/${i.rfq.id}`} className="group flex items-center gap-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium group-hover:underline">{i.rfq.title}</p>
                      <p className="text-[13px] text-muted">
                        {i.rfq.buyer.companyName} ·{" "}
                        {t("quantity", { quantity: formatNumber(i.rfq.quantity, locale), unit: unit(i.rfq.unit), country: countryName(i.rfq.destinationCountry, locale) })}
                      </p>
                    </div>
                    {i.rfq.quotations.length > 0 ? <Badge tone="sage">{t("quoted")}</Badge> : <InviteStatusBadge status={i.status} />}
                    <ArrowRight className="size-4 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title={t("activity")}>
          {data.activity.length === 0 ? <PanelEmpty>{t("noActivity")}</PanelEmpty> : <ActivityList items={data.activity} describe={describe} hrefFor={hrefFor} />}
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title={t("products")}
          action={
            <Link href="/supplier/products" className="text-sm font-medium hover:underline">
              {t("manageProducts")}
            </Link>
          }
        >
          {data.products.length === 0 ? (
            <PanelEmpty
              action={
                <Button asChild size="sm">
                  <Link href="/supplier/products/new">{t("addProduct")}</Link>
                </Button>
              }
            >
              {t("noProducts")}
            </PanelEmpty>
          ) : (
            <ul className="grid grid-cols-2 gap-3">
              {data.products.map((p) => (
                <li key={p.id}>
                  <Link href={`/supplier/products/${p.id}/edit`} className="group block overflow-hidden rounded-xl border border-line">
                    <ProductVisual imageId={p.images[0]?.fileId ?? null} categorySlug={p.category.slug} alt={p.name} noImageLabel={ts("noImage")} photoNote={p.isDemo ? ts("stockPhoto") : undefined} />
                    <div className="p-3">
                      <p className="truncate text-sm font-medium group-hover:underline">{p.name}</p>
                      <p className="mt-0.5 flex items-center justify-between text-xs text-muted">
                        <span>
                          MOQ {formatNumber(p.moq, locale)} {unit(p.moqUnit)}
                        </span>
                        <span>{tst(p.status)}</span>
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel
          title={t("documents")}
          action={
            <Link href="/supplier/documents" className="text-sm font-medium hover:underline">
              {t("manageDocuments")}
            </Link>
          }
        >
          {data.documents.length === 0 ? (
            <PanelEmpty>{t("noDocuments")}</PanelEmpty>
          ) : (
            <ul className="-my-2 divide-y divide-line">
              {data.documents.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="truncate text-sm font-medium">{d.name}</span>
                  <EvidenceBadge level={levelOf[d.reviewStatus]} />
                </li>
              ))}
            </ul>
          )}
          {data.profile.status !== "PUBLISHED" && (
            <Alert tone="warning" className="mt-4">
              {t("statusDraft")}
            </Alert>
          )}
        </Panel>
      </div>
    </div>
  );
}
