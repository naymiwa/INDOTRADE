import { ArrowRight, Check, FileText, MessageSquareText, Scale, Sparkles, Store } from "lucide-react";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { AgentPreview } from "@/components/landing/agent-preview";
import { ArchipelagoMap } from "@/components/landing/archipelago-map";
import { CategoryGrid } from "@/components/landing/category-grid";
import { HeroSearch } from "@/components/landing/hero-search";
import { HeroVisual } from "@/components/landing/hero-visual";
import { ProcessSteps } from "@/components/landing/process-steps";
import { EvidenceLegend } from "@/components/suppliers/evidence-badge";
import { SupplierCard } from "@/components/suppliers/supplier-card";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { categoryName } from "@/lib/catalog/categories";
import { CTA_PHOTO } from "@/lib/catalog/photos";
import { getCategoriesWithCounts, getFeaturedSuppliers, getPlatformStats, getProvinceCounts } from "@/lib/services/suppliers";
import { formatNumber } from "@/lib/utils/format";

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function SectionHeading({ eyebrow, title, id, action }: { eyebrow: string; title: string; id: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-sage-700">{eyebrow}</p>
        <h2 id={id} className="mt-2 text-3xl font-semibold tracking-tight md:text-[40px] md:leading-tight">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

export default async function HomePage() {
  const [t, locale, stats, categories, featured, provinces, user] = await Promise.all([
    getTranslations("Home"),
    getLocale(),
    getPlatformStats(),
    getCategoriesWithCounts(),
    getFeaturedSuppliers(6),
    getProvinceCounts(),
    getSessionUser(),
  ]);

  const directoryHref = (path: string) =>
    user ? path : `/login?next=${encodeURIComponent(`/${locale}${path}`)}`;
  const productsHref = (category?: string) =>
    directoryHref(`/products${category ? `?category=${category}` : ""}`);
  const suppliersHref = directoryHref("/suppliers");

  const steps = [
    { icon: MessageSquareText, title: t("p1Title"), text: t("p1Text") },
    { icon: Sparkles, title: t("p2Title"), text: t("p2Text") },
    { icon: Scale, title: t("p3Title"), text: t("p3Text") },
    { icon: FileText, title: t("p4Title"), text: t("p4Text") },
  ];

  const bigStats = [
    { value: stats.suppliers, label: t("statSuppliers", { count: stats.suppliers }) },
    { value: stats.products, label: t("statProducts", { count: stats.products }) },
    { value: stats.provinces, label: t("statProvinces", { count: stats.provinces }) },
    { value: categories.length, label: t("statCategories", { count: categories.length }) },
  ].map((s) => ({ ...s, label: s.label.replace(/^\S+\s/, "") }));

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(#473C3314_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(180deg,black_40%,transparent)]" />
        <Container className="relative grid items-center gap-12 pb-16 pt-10 md:pb-24 md:pt-14 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <h1 className="text-[44px] font-bold leading-[1.02] tracking-[-0.03em] text-ink sm:text-6xl lg:text-[72px]">
              {t("heroTitleA")}
              <span className="mt-1 block font-serif text-[1.08em] font-normal italic tracking-[-0.01em] text-sage-600">{t("heroTitleB")}</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-bark-700">{t("heroText")}</p>
            <div className="mt-8 max-w-xl">
              <HeroSearch action={`/${locale}/suppliers`} />
            </div>
          </div>
          <HeroVisual
            suppliersLabel={t("statSuppliers", { count: stats.suppliers })}
            provincesLabel={t("statProvinces", { count: stats.provinces })}
            initials={featured.slice(0, 4).map((s) => initialsOf(s.companyName))}
            agentTitle={t("heroAgentTitle")}
            agentText={t("heroAgentText")}
            photoAlt={t("heroPhotoAlt")}
          />
        </Container>
      </section>

      {/* ── How it works ─────────────────────────────────────── */}
      <section id="how-it-works" className="scroll-mt-20 bg-surface py-16 md:py-24" aria-labelledby="how-title">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-sage-700">{t("processEyebrow")}</p>
            <h2 id="how-title" className="mt-2 text-3xl font-semibold tracking-tight md:text-[40px] md:leading-tight">
              {t("processTitle")}
            </h2>
          </div>
          <div className="mt-14">
            <ProcessSteps steps={steps} />
          </div>
        </Container>
      </section>

      {/* ── Categories ───────────────────────────────────────── */}
      <section className="py-16 md:py-24" aria-labelledby="categories-title">
        <Container>
          <SectionHeading
            id="categories-title"
            eyebrow={t("categoriesEyebrow")}
            title={t("categoriesTitle")}
            action={
              <Link href={productsHref()} className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
                {t("browseAll")} <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
          <div className="mt-10">
            <CategoryGrid
              items={categories.map((c) => ({
                slug: c.slug,
                href: productsHref(c.slug),
                name: categoryName(c, locale),
                countLabel: t("categoryCount", { count: c.productCount }),
              }))}
            />
          </div>
        </Container>
      </section>

      {/* ── AI agent ─────────────────────────────────────────── */}
      <section className="overflow-hidden py-16 md:py-24" aria-labelledby="agent-title">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-sage-700">{t("agentEyebrow")}</p>
            <h2 id="agent-title" className="mt-2 text-3xl font-semibold tracking-tight md:text-[40px] md:leading-tight">
              {t("agentTitle")}
            </h2>
            <ul className="mt-8 space-y-4">
              {[t("agentPoint1"), t("agentPoint2"), t("agentPoint3")].map((p) => (
                <li key={p} className="flex items-center gap-3 text-[17px] text-bark-800">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sage-100 text-sage-800">
                    <Check className="size-4" aria-hidden />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <Button asChild size="lg" className="mt-10">
              <Link href="/register">
                {t("agentCta")} <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
          <AgentPreview
            label={t("mockLabel")}
            prompt={t("mockPrompt")}
            fields={[
              { label: t("mockProduct"), value: t("mockProductValue") },
              { label: t("mockQty"), value: t("mockQtyValue") },
              { label: t("mockDest"), value: t("mockDestValue") },
              { label: t("mockCert"), value: t("mockCertValue") },
            ]}
            matches={t("mockMatches")}
            suppliers={featured.filter((s) => s.categories.some((c) => c.slug === "coconut-natural")).slice(0, 3).map((s) => s.companyName)}
            approve={t("mockApprove")}
            waiting={t("mockWaiting")}
          />
        </Container>
      </section>

      {/* ── Live stats + map ─────────────────────────────────── */}
      <section className="pb-16 md:pb-24" aria-labelledby="stats-title">
        <Container>
          <div className="overflow-hidden rounded-[32px] bg-bark-800 p-6 text-white md:p-10">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <h2 id="stats-title" className="max-w-sm text-3xl font-semibold tracking-tight md:text-4xl">
                {t("statsTitle")}
              </h2>
              <dl className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4">
                {bigStats.map((s) => (
                  <div key={s.label} className="flex flex-col border-l-2 border-sun-400 pl-4">
                    <dt className="text-sm text-white/70">{s.label}</dt>
                    <dd className="order-first text-4xl font-bold tracking-tight text-sun-300">{formatNumber(s.value, locale)}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="mt-8 overflow-x-auto rounded-3xl">
              <div className="min-w-[680px]">
                <ArchipelagoMap counts={provinces} label={t("mapLabel")} legend={t("mapLegend")} source={t("mapSource")} locale={locale} />
              </div>
            </div>
            <p className="mt-4 text-xs text-white/55">{t("statsNote")}</p>
          </div>
        </Container>
      </section>

      {/* ── Featured suppliers ───────────────────────────────── */}
      <section className="bg-surface py-16 md:py-24" aria-labelledby="featured-title">
        <Container>
          <SectionHeading
            id="featured-title"
            eyebrow={t("featuredText")}
            title={t("featuredTitle")}
            action={
              <Link href={suppliersHref} className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
                {t("allSuppliers")} <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
          {featured.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-dashed border-line-strong p-8 text-center text-muted">{t("featuredEmpty")}</p>
          ) : (
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((s) => (
                <SupplierCard key={s.id} supplier={s} />
              ))}
            </div>
          )}
          <div className="mt-12 rounded-3xl border border-line bg-canvas p-6 md:p-8">
            <h3 className="text-lg font-semibold">{t("evidenceTitle")}</h3>
            <p className="mt-1 text-sm text-muted">{t("evidenceText")}</p>
            <div className="mt-5">
              <EvidenceLegend />
            </div>
          </div>
        </Container>
      </section>

      {/* ── Supplier CTA ─────────────────────────────────────── */}
      <section id="for-suppliers" className="scroll-mt-20 py-16 md:py-24" aria-labelledby="supplier-cta-title">
        <Container>
          <div className="relative grid overflow-hidden rounded-[32px] bg-sage-700 text-white lg:grid-cols-2">
            <div className="relative z-10 p-8 md:p-12">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/15">
                <Store className="size-6" aria-hidden />
              </span>
              <h2 id="supplier-cta-title" className="mt-6 text-3xl font-semibold tracking-tight md:text-[40px] md:leading-tight">
                {t("supplierCtaTitle")}
              </h2>
              <p className="mt-3 text-lg text-white/85">{t("supplierCtaText")}</p>
              <ul className="mt-8 space-y-3">
                {[t("supplierCtaPoint1"), t("supplierCtaPoint2"), t("supplierCtaPoint3")].map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sun-400 text-bark-900">
                      <Check className="size-3.5" aria-hidden />
                    </span>
                    <span className="text-white/90">{point}</span>
                  </li>
                ))}
              </ul>
              <Button asChild size="lg" className="mt-10">
                <Link href="/register?role=supplier">
                  {t("supplierCtaButton")} <ArrowRight aria-hidden />
                </Link>
              </Button>
            </div>
            <div className="relative min-h-[280px]">
              <Image src={CTA_PHOTO} alt={t("supplierCtaAlt")} fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />
              <span aria-hidden className="absolute inset-0 hidden bg-[linear-gradient(90deg,#5f6f36_0%,transparent_35%)] lg:block" />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
