import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ProductForm } from "@/components/forms/product-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/page-header";
import { requireSupplier } from "@/lib/auth/guards";
import { formCategories, productToForm } from "@/lib/services/product-form-data";
import { getOwnProduct } from "@/lib/services/supplier-workspace";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("ProductForm"))("editTitle") };
}

export default async function EditProductPage(props: PageProps<"/[locale]/supplier/products/[id]/edit">) {
  const user = await requireSupplier();
  const { id } = await props.params;
  // Scoped by supplierId: another supplier's product id is simply "not found".
  const product = await getOwnProduct(user.supplierProfile.id, id);
  if (!product) notFound();
  const [t, tn, tc, locale] = await Promise.all([getTranslations("ProductForm"), getTranslations("AppNav"), getTranslations("Common"), getLocale()]);
  return (
    <div className="space-y-6">
      <Breadcrumbs label={tc("breadcrumb")} items={[{ label: tn("products"), href: "/supplier/products" }, { label: product.name }]} />
      <PageHeader title={t("editTitle")} description={product.name} />
      <ProductForm initial={productToForm(product)} categories={formCategories(locale)} profilePublished={user.supplierProfile.status === "PUBLISHED"} />
    </div>
  );
}
