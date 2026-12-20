import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { ProductForm } from "@/components/forms/product-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/page-header";
import { requireSupplier } from "@/lib/auth/guards";
import { emptyProduct, formCategories } from "@/lib/services/product-form-data";
import { getOwnProfile } from "@/lib/services/supplier-workspace";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("ProductForm"))("newTitle") };
}

export default async function NewProductPage() {
  const user = await requireSupplier();
  const [t, tn, tc, locale, profile] = await Promise.all([
    getTranslations("ProductForm"),
    getTranslations("AppNav"),
    getTranslations("Common"),
    getLocale(),
    getOwnProfile(user.supplierProfile.id),
  ]);
  return (
    <div className="space-y-6">
      <Breadcrumbs label={tc("breadcrumb")} items={[{ label: tn("products"), href: "/supplier/products" }, { label: t("newTitle") }]} />
      <PageHeader title={t("newTitle")} description={t("newText")} />
      <ProductForm initial={emptyProduct(profile)} categories={formCategories(locale)} profilePublished={profile.status === "PUBLISHED"} />
    </div>
  );
}
