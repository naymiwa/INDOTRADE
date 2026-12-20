/* eslint-disable @next/next/no-img-element -- cover photos come from our own /api/files route or /public */
import { ExternalLink, MapPin, MessageSquare, Pencil, Send } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { DocumentsTable } from "@/components/suppliers/documents-table";
import { ProductRow } from "@/components/suppliers/product-row";
import { EvidenceBadge } from "@/components/suppliers/evidence-badge";
import { SaveSupplierButton } from "@/components/suppliers/save-supplier-button";
import { SupplierAvatar } from "@/components/suppliers/supplier-avatar";
import { categoryPhoto } from "@/lib/catalog/photos";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { categoryName } from "@/lib/catalog/categories";
import { countryName } from "@/lib/catalog/regions";
import { getLabel } from "@/lib/i18n/server-labels";
import { getSupplierProfile } from "@/lib/services/suppliers";
import { formatNumber } from "@/lib/utils/format";

type Props = PageProps<"/[locale]/suppliers/[slug]">;

async function load(slug: string) {
  const user = await getSessionUser();
  const profile = await getSupplierProfile(slug, {
    supplierId: user?.supplierProfile?.id,
    buyerId: user?.buyerProfile?.id,
  });
  return { user, profile };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { profile } = await load(slug);
  if (!profile) return {};
  return { title: profile.companyName, description: profile.description ?? undefined };
}

export default async function SupplierPage({ params }: Props) {
  const { slug } = await params;
  const { user, profile } = await load(slug);
  if (!profile) notFound();

  const [t, tc, tn, locale, unit, bizType, cert] = await Promise.all([
    getTranslations("SupplierProfile"),
    getTranslations("Common"),
    getTranslations("Nav"),
    getLocale(),
    getLabel("Units"),
    getLabel("SupplierBusinessType"),
    getLabel("Certification"),
      ]);

  const sections = [
    { id: "overview", label: t("overview") },
    { id: "products", label: t("products") },
    { id: "capabilities", label: t("capabilities") },
    { id: "documents", label: t("documents") },
  ];

  const coverId = profile.products.find((p) => p.imageIds.length)?.imageIds[0] ?? null;

  const fact = (label: string, value: React.ReactNode) => (
    <div className="border-b border-line py-3 last:border-0 sm:grid sm:grid-cols-[180px_1fr] sm:gap-4">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm text-ink sm:mt-0">{value || <EvidenceBadge level="missing" />}</dd>
    </div>
  );

  return (
    <div className="pb-16">
      <div className="border-b border-line bg-surface">
        <Container className="py-8">
          <Breadcrumbs
            label={tc("breadcrumb")}
            items={[{ label: tc("home"), href: "/" }, { label: tn("discoverSuppliers"), href: "/suppliers" }, { label: profile.companyName }]}
          />
          {/* Cover: the supplier's first product photo, else the category photo. */}
          <div className="relative mt-6 h-40 overflow-hidden rounded-3xl bg-surface-2 md:h-56">
            <img
              src={coverId ? `/api/files/${coverId}` : categoryPhoto(profile.categories[0]?.slug ?? "other-products")}
              alt=""
              className="size-full object-cover"
            />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgb(40_33_27/0.35))]" />
          </div>
          <div className="relative -mt-10 flex flex-col gap-5 px-2 md:flex-row md:items-start md:px-6">
            <SupplierAvatar name={profile.companyName} logoFileId={profile.logoFileId} size="lg" className="size-20 border-4 border-surface text-2xl shadow-[var(--shadow-card)]" />
            <div className="min-w-0 flex-1 md:pt-12">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">{profile.companyName}</h1>
                {profile.isDemo && <Badge tone="demo">{tc("demoProfile")}</Badge>}
              </div>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-4" aria-hidden />
                  {[profile.city, profile.province, "Indonesia"].filter(Boolean).join(", ")}
                </span>
                <span>{bizType(profile.businessType)}</span>
                {profile.yearEstablished && <span>{tc("established", { year: profile.yearEstablished })}</span>}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {profile.categories.map((c) => (
                  <Badge key={c.id} tone="sage">
                    {categoryName(c, locale)}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <nav aria-label={t("sections")} className="mt-8 flex gap-1 overflow-x-auto">
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-bark-700 hover:bg-surface-2 hover:text-ink">
                {s.label}
              </a>
            ))}
          </nav>
        </Container>
      </div>

      <Container className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-8">
          {profile.status !== "PUBLISHED" && <Alert tone="warning">{t("draftNote")}</Alert>}

          <section id="overview" className="scroll-mt-24">
            <Card>
              <CardBody>
                <h2 className="text-lg font-semibold">{t("overview")}</h2>
                {profile.description ? (
                  <p className="mt-3 max-w-3xl leading-relaxed text-bark-700">{profile.description}</p>
                ) : (
                  <EvidenceBadge level="missing" className="mt-3" />
                )}
                <dl className="mt-5">
                  {fact(t("location"), [profile.city, profile.province].filter(Boolean).join(", "))}
                  {fact(t("businessType"), bizType(profile.businessType))}
                  {fact(t("established"), profile.yearEstablished)}
                  {fact(t("employees"), profile.employeeRange)}
                  {fact(t("industries"), profile.categories.map((c) => categoryName(c, locale)).join(", "))}
                  {fact(
                    t("exportMarkets"),
                    profile.exportMarkets.length ? profile.exportMarkets.map((c) => countryName(c, locale)).join(", ") : null,
                  )}
                  {fact(
                    t("website"),
                    profile.website ? (
                      <a href={profile.website} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 underline">
                        {profile.website.replace(/^https?:\/\//, "")} <ExternalLink className="size-3.5" aria-hidden />
                      </a>
                    ) : null,
                  )}
                </dl>
              </CardBody>
            </Card>
          </section>

          <section id="products" className="scroll-mt-24">
            <h2 className="mb-4 text-lg font-semibold">
              {t("products")} <span className="text-muted">({profile.products.length})</span>
            </h2>
            {profile.products.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line-strong bg-surface p-6 text-sm text-muted">{t("noProducts")}</p>
            ) : (
              <div className="space-y-4">
                {profile.products.map((p) => (
                  <ProductRow key={p.id} product={p} />
                ))}
              </div>
            )}
          </section>

          <section id="capabilities" className="scroll-mt-24">
            <Card>
              <CardBody>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold">{t("capabilities")}</h2>
                  <EvidenceBadge level="declared" />
                </div>
                <p className="mt-1 text-[13px] text-muted">{t("declaredNote")}</p>
                <dl className="mt-4">
                  {fact(
                    t("monthlyCapacity"),
                    profile.monthlyCapacity ? tc("perMonth", { value: `${formatNumber(profile.monthlyCapacity, locale)} ${unit(profile.capacityUnit)}` }) : null,
                  )}
                  {fact(t("facilities"), profile.facilities)}
                  {fact(t("customization"), profile.customization)}
                </dl>
              </CardBody>
            </Card>
          </section>

          <section id="documents" className="scroll-mt-24 space-y-4">
            <h2 className="text-lg font-semibold">{t("documents")}</h2>
            <Card>
              <CardBody>
                <h3 className="text-sm font-semibold">{t("certifications")}</h3>
                {profile.certifications.length === 0 ? (
                  <p className="mt-2 text-sm text-muted">{t("noCertifications")}</p>
                ) : (
                  <ul className="mt-3 divide-y divide-line">
                    {profile.certifications.map((c) => (
                      <li key={c.key} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                        <span className="text-sm font-medium">{cert(c.key)}</span>
                        <span className="flex items-center gap-1.5">
                          {c.expired && <Badge tone="error">{t("expired")}</Badge>}
                          <EvidenceBadge level={c.level} />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardBody>
            </Card>
            {profile.documents.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line-strong bg-surface p-6 text-sm text-muted">{t("noDocuments")}</p>
            ) : (
              <DocumentsTable documents={profile.documents} canOpenBuyerFiles={profile.canOpenBuyerFiles} />
            )}
            <p className="text-xs text-muted">{t("privateHidden")}</p>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <CardBody className="space-y-3">
              {profile.isOwner ? (
                <>
                  <p className="text-sm text-muted">{t("ownerNote")}</p>
                  <Button asChild variant="dark" className="w-full">
                    <Link href="/supplier/profile">
                      <Pencil aria-hidden /> {t("editProfile")}
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <h2 className="text-base font-semibold">{t("sourcing")}</h2>
                  <p className="text-sm leading-relaxed text-muted">{t("sourcingText")}</p>
                  {user?.role === "BUYER" ? (
                    <>
                      <Button asChild className="w-full">
                        <Link href={`/buyer/rfqs/new?supplier=${profile.slug}`}>
                          <Send aria-hidden /> {t("requestQuote")}
                        </Link>
                      </Button>
                      <Button asChild variant="dark" className="w-full">
                        <Link href={`/buyer/messages/new?supplier=${profile.slug}`}>
                          <MessageSquare aria-hidden /> {t("sendInquiry")}
                        </Link>
                      </Button>
                      <SaveSupplierButton supplierId={profile.id} initialSaved={profile.saved} />
                    </>
                  ) : user ? null : (
                    <Button asChild className="w-full">
                      <Link href={`/login?next=${encodeURIComponent(`/${locale}/suppliers/${profile.slug}`)}`}>{t("signInToSource")}</Link>
                    </Button>
                  )}
                </>
              )}
              <p className="border-t border-line pt-3 text-[13px] text-muted">
                {t("contact")}: <span className="font-medium text-ink">{profile.contactName}</span>
              </p>
            </CardBody>
          </Card>

          {profile.missing.length > 0 && (
            <Card>
              <CardBody>
                <div className="flex items-center gap-2">
                  <EvidenceBadge level="missing" />
                </div>
                <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-bark-700">
                  {profile.missing.map((m) => (
                    <li key={m}>{t(`missing_${m}`)}</li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}
          {profile.isDemo && <Alert tone="info">{tc("demoNotice")}</Alert>}
        </aside>
      </Container>
    </div>
  );
}
