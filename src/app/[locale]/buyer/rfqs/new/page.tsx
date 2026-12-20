import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { RfqForm } from "@/components/forms/rfq-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/page-header";
import { requireBuyer } from "@/lib/auth/guards";
import { CATEGORY_SEED } from "@/lib/catalog/categories";
import { sortedCountries } from "@/lib/catalog/regions";
import { db } from "@/lib/db";
import { formCategories } from "@/lib/services/product-form-data";
import { invitableSuppliers } from "@/lib/services/rfqs";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("RfqForm"))("newTitle") };
}

export default async function NewRfqPage(props: PageProps<"/[locale]/buyer/rfqs/new">) {
  const user = await requireBuyer();
  const sp = await props.searchParams;
  const [t, tn, tc, locale, suppliers, buyer] = await Promise.all([
    getTranslations("RfqForm"),
    getTranslations("AppNav"),
    getTranslations("Common"),
    getLocale(),
    invitableSuppliers(user.buyerProfile.id),
    db.buyerProfile.findUniqueOrThrow({ where: { id: user.buyerProfile.id }, select: { country: true } }),
  ]);
  // "Request quote" on a supplier profile pre-selects that supplier.
  const target = typeof sp.supplier === "string" ? suppliers.find((s) => s.slug === sp.supplier) : undefined;

  return (
    <div className="space-y-6">
      <Breadcrumbs label={tc("breadcrumb")} items={[{ label: tn("rfqs"), href: "/buyer/rfqs" }, { label: t("newTitle") }]} />
      <PageHeader title={t("newTitle")} description={target ? t("newTextTo", { supplier: target.companyName }) : t("newText")} />
      <RfqForm
        categories={formCategories(locale)}
        countries={sortedCountries(locale)}
        suppliers={suppliers}
        initial={{
          id: null,
          category: target?.categories[0] ?? CATEGORY_SEED[0].slug,
          title: "",
          productName: "",
          specifications: "",
          quantity: "",
          unit: "kg",
          destinationCountry: buyer.country,
          deliveryDate: "",
          packaging: "",
          requiredCertifications: [],
          notes: "",
          visibility: target ? "INVITED" : "CATEGORY",
          supplierIds: target ? [target.id] : [],
        }}
      />
    </div>
  );
}
