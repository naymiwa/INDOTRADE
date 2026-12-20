import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { sortedCountries } from "@/lib/catalog/regions";
import { BuyerProfileForm } from "@/components/forms/buyer-profile-form";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireBuyer } from "@/lib/auth/guards";
import { db } from "@/lib/db";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("BuyerProfile"))("metaTitle") };
}

export default async function BuyerProfilePage() {
  const user = await requireBuyer();
  const t = await getTranslations("BuyerProfile");
  // Always read the session user's own profile; no id comes from the URL.
  const profile = await db.buyerProfile.findUniqueOrThrow({
    where: { id: user.buyerProfile.id },
    select: { fullName: true, companyName: true, country: true, businessType: true, phone: true },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title={t("title")} description={t("description")} />
      <Card className="p-5 md:p-8">
        <BuyerProfileForm
          countries={sortedCountries(await getLocale())}
          initial={{
            email: user.email,
            fullName: profile.fullName,
            companyName: profile.companyName,
            country: profile.country,
            businessType: profile.businessType,
            phone: profile.phone ?? "",
            preferredLanguage: user.preferredLanguage,
          }}
        />
      </Card>
    </div>
  );
}
