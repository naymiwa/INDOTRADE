import { ArrowRight, Check, FileSearch, Handshake, Layers, MapPinned, MessagesSquare, Scale, Search, ShieldCheck } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { ArchipelagoMap } from "@/components/landing/archipelago-map";
import { HeroSearch } from "@/components/landing/hero-search";
import { EvidenceLegend } from "@/components/suppliers/evidence-badge";
import { SupplierCard } from "@/components/suppliers/supplier-card";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";
import { categoryName } from "@/lib/catalog/categories";
import { categoryVisual } from "@/lib/catalog/visuals";
import { getCategoriesWithCounts, getFeaturedSuppliers, getPlatformStats, getProvinceCounts } from "@/lib/services/suppliers";
import { cn } from "@/lib/utils/cn";

export default async function HomePage() {
  const [t, locale, stats, categories, featured, provinces] = await Promise.all([
    getTranslations("Home"),
    getLocale(),
    getPlatformStats(),
    getCategoriesWithCounts(),
    getFeaturedSuppliers(6),
    getProvinceCounts(),
  ]);

  const steps = [
    { icon: Search, title: t("step1Title"), text: t("step1Text") },
    { icon: Scale, title: t("step2Title"), text: t("step2Text") },
    { icon: Handshake, title: t("step3Title"), text: t("step3Text") },
  ];
  const reasons = [
    { icon: MapPinned, title: t("why1Title"), text: t("why1Text") },
    { icon: Layers, title: t("why2Title"), text: t("why2Text") },
    { icon: FileSearch, title: t("why3Title"), text: t("why3Text") },
    { icon: ShieldCheck, title: t("why4Title"), text: t("why4Text") },
    { icon: MessagesSquare, title: t("why5Title"), text: t("why5Text") },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-[linear-gradient(180deg,#F5F8EC_0%,#FAF9F4_70%)]">
        <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-sun-300/25 blur-3xl" />
        <Container className="relative grid gap-12 py-16 md:py-20 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-lg border border-sage-200 bg-surface/70 px-3 py-1 text-[13px] font-medium text-sage-800">
              <span className="size-1.5 rounded-full bg-sage-600" aria-hidden />
              {t("heroEyebrow")}
            </p>
            <h1 className="mt-5 max-w-xl text-[40px] font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-[60px]">
              {t("heroTitle")}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-bark-700">{t("heroText")}</p>
            <div className="mt-8 max-w-xl">
              <HeroSearch action={`/${locale}/suppliers`} />
              <p className="mt-2 text-xs text-muted">{t("searchHint")}</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/suppliers">
                  {t("exploreSuppliers")} <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/register?role=supplier">{t("joinAsSupplier")}</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-[18px] border border-line bg-surface p-5 shadow-[var(--shadow-card)] md:p-6">
            <h2 className="text-sm font-semibold text-ink">{t("mapTitle")}</h2>
            <div className="mt-3">
              <ArchipelagoMap counts={provinces} label={t("mapLabel")} />
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4">
              {[
                t("statSuppliers", { count: stats.suppliers }),
                t("statProducts", { count: stats.products }),
                t("statProvinces", { count: stats.provinces }),
              ].map((label) => {
                const [num, ...rest] = label.split(" ");
                return (
                  <div key={label}>
                    <dt className="sr-only">{label}</dt>
                    <dd>
                      <span className="block text-2xl font-semibold text-ink">{num}</span>
                      <span className="text-xs text-muted">{rest.join(" ")}</span>
                    </dd>
                  </div>
                );
              })}
            </dl>
            <p className="mt-3 text-[11px] text-muted">{t("mapNote")}</p>
          </div>
        </Container>
      </section>

      {/* Categories */}
      <section className="py-16 md:py-20" aria-labelledby="categories-title">
        <Container>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 id="categories-title" className="text-3xl font-semibold tracking-tight md:text-4xl">
                {t("categoriesTitle")}
              </h2>
              <p className="mt-2 max-w-2xl text-muted">{t("categoriesText")}</p>
            </div>
            <Link href="/products" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
              {t("browseAll")} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {categories.map((c) => {
              const { icon: Icon, tint, ink } = categoryVisual(c.slug);
              return (
                <li key={c.id}>
                  <Link
                    href={`/products?category=${c.slug}`}
                    className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-surface-2/50 md:p-5"
                  >
                    <span className={cn("grid size-11 place-items-center rounded-xl", tint)}>
                      <Icon className={cn("size-5", ink)} aria-hidden />
                    </span>
                    <span className="mt-4 text-[15px] font-semibold leading-snug text-ink">{categoryName(c, locale)}</span>
                    <span className="mt-1 text-[13px] text-muted">{t("categoryCount", { count: c.productCount })}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 border-y border-line bg-surface py-16 md:py-20" aria-labelledby="how-title">
        <Container>
          <h2 id="how-title" className="text-3xl font-semibold tracking-tight md:text-4xl">
            {t("howTitle")}
          </h2>
          <p className="mt-2 max-w-2xl text-muted">{t("howText")}</p>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative rounded-2xl border border-line bg-canvas p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-sun-400 text-bark-900">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">{t("stepLabel", { n: i + 1 })}</span>
                </div>
                <h3 className="mt-5 text-xl font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-bark-700">{text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Featured suppliers */}
      <section className="py-16 md:py-20" aria-labelledby="featured-title">
        <Container>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 id="featured-title" className="text-3xl font-semibold tracking-tight md:text-4xl">
                {t("featuredTitle")}
              </h2>
              <p className="mt-2 text-muted">{t("featuredText")}</p>
            </div>
            <Link href="/suppliers" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
              {t("allSuppliers")} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          {featured.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-dashed border-line-strong p-8 text-center text-muted">{t("featuredEmpty")}</p>
          ) : (
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((s) => (
                <SupplierCard key={s.id} supplier={s} />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* Why + evidence */}
      <section className="border-t border-line bg-surface py-16 md:py-20" aria-labelledby="why-title">
        <Container>
          <h2 id="why-title" className="text-3xl font-semibold tracking-tight md:text-4xl">
            {t("whyTitle")}
          </h2>
          <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sage-50 text-sage-700">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-bark-700">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-14 rounded-[18px] border border-line bg-canvas p-6 md:p-8">
            <h3 className="text-xl font-semibold">{t("evidenceTitle")}</h3>
            <p className="mt-2 max-w-3xl text-bark-700">{t("evidenceText")}</p>
            <div className="mt-6">
              <EvidenceLegend />
            </div>
          </div>
        </Container>
      </section>

      {/* Supplier CTA */}
      <section id="for-suppliers" className="scroll-mt-20 bg-bark-800 py-16 text-white md:py-20" aria-labelledby="supplier-cta-title">
        <Container className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h2 id="supplier-cta-title" className="text-3xl font-semibold tracking-tight md:text-4xl">
              {t("supplierCtaTitle")}
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/80">{t("supplierCtaText")}</p>
            <Button asChild size="lg" className="mt-8">
              <Link href="/register?role=supplier">
                {t("supplierCtaButton")} <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
          <ul className="space-y-3">
            {[t("supplierCtaPoint1"), t("supplierCtaPoint2"), t("supplierCtaPoint3")].map((point) => (
              <li key={point} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-sage-400 text-bark-900">
                  <Check className="size-4" aria-hidden />
                </span>
                <span className="text-white/90">{point}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
