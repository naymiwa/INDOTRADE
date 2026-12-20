import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { SupplierProfileForm } from "@/components/forms/supplier-profile-form";
import { PublishPanel } from "@/components/workspace/publish-panel";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireSupplier } from "@/lib/auth/guards";
import { CATEGORY_SEED, categoryName } from "@/lib/catalog/categories";
import { sortedCountries } from "@/lib/catalog/regions";
import { getOwnProfile } from "@/lib/services/supplier-workspace";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("SupplierEdit"))("metaTitle") };
}

export default async function SupplierProfileEditPage() {
  const user = await requireSupplier();
  const [t, locale, p] = await Promise.all([getTranslations("SupplierEdit"), getLocale(), getOwnProfile(user.supplierProfile.id)]);
  const s = (v: string | number | null) => (v === null ? "" : String(v));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title={t("title")} description={t("intro")} />
      <PublishPanel published={p.status === "PUBLISHED"} slug={p.slug} />
      <Card className="p-5 md:p-8">
        <SupplierProfileForm
          countries={sortedCountries(locale)}
          categories={CATEGORY_SEED.map((c) => ({ slug: c.slug, name: categoryName(c, locale) }))}
          initial={{
            companyName: p.companyName,
            contactName: p.contactName,
            description: s(p.description),
            businessType: p.businessType,
            province: p.province,
            city: s(p.city),
            yearEstablished: s(p.yearEstablished),
            website: s(p.website),
            employeeRange: s(p.employeeRange),
            monthlyCapacity: s(p.monthlyCapacity),
            capacityUnit: s(p.capacityUnit),
            facilities: s(p.facilities),
            customization: s(p.customization),
            categories: p.categories.map((c) => c.slug),
            declaredCertifications: p.declaredCertifications,
            exportMarkets: p.exportMarkets,
            logoFileId: p.logoFileId,
          }}
        />
      </Card>
    </div>
  );
}
