import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { RfqForm } from "@/components/forms/rfq-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/page-header";
import { requireBuyer } from "@/lib/auth/guards";
import { sortedCountries } from "@/lib/catalog/regions";
import { db } from "@/lib/db";
import { formCategories } from "@/lib/services/product-form-data";
import { invitableSuppliers } from "@/lib/services/rfqs";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("RfqForm"))("editTitle") };
}

export default async function EditRfqPage(props: PageProps<"/[locale]/buyer/rfqs/[id]/edit">) {
  const user = await requireBuyer();
  const { id } = await props.params;
  // Only the buyer's own drafts can be edited; submitted RFQs are fixed.
  const rfq = await db.rfq.findFirst({
    where: { id, buyerId: user.buyerProfile.id, status: "DRAFT" },
    include: { category: { select: { slug: true } }, invites: { select: { supplierId: true } } },
  });
  if (!rfq) notFound();
  const [t, tn, tc, locale, suppliers] = await Promise.all([
    getTranslations("RfqForm"),
    getTranslations("AppNav"),
    getTranslations("Common"),
    getLocale(),
    invitableSuppliers(user.buyerProfile.id),
  ]);
  return (
    <div className="space-y-6">
      <Breadcrumbs label={tc("breadcrumb")} items={[{ label: tn("rfqs"), href: "/buyer/rfqs" }, { label: rfq.title, href: `/buyer/rfqs/${rfq.id}` }, { label: tc("edit") }]} />
      <PageHeader title={t("editTitle")} description={rfq.title} />
      <RfqForm
        categories={formCategories(locale)}
        countries={sortedCountries(locale)}
        suppliers={suppliers}
        initial={{
          id: rfq.id,
          category: rfq.category.slug,
          title: rfq.title,
          productName: rfq.productName,
          specifications: rfq.specifications,
          quantity: String(rfq.quantity),
          unit: rfq.unit,
          destinationCountry: rfq.destinationCountry,
          deliveryDate: rfq.deliveryDate ? rfq.deliveryDate.toISOString().slice(0, 10) : "",
          packaging: rfq.packaging ?? "",
          requiredCertifications: rfq.requiredCertifications,
          notes: rfq.notes ?? "",
          visibility: rfq.visibility,
          supplierIds: rfq.invites.map((i) => i.supplierId),
        }}
      />
    </div>
  );
}
