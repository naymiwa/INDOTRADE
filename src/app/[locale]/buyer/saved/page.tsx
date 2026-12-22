import { Bookmark } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SavedSupplierCard } from "@/components/suppliers/saved-supplier-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "@/i18n/navigation";
import { requireBuyer } from "@/lib/auth/guards";
import { getSavedSuppliers } from "@/lib/services/suppliers";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("SavedSuppliers"))("title") };
}

export default async function SavedSuppliersPage() {
  const user = await requireBuyer();
  const [t, saved] = await Promise.all([getTranslations("SavedSuppliers"), getSavedSuppliers(user.buyerProfile.id)]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />
      {saved.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={t("emptyTitle")}
          description={t("emptyText")}
          action={
            <Button asChild>
              <Link href="/suppliers">{t("browse")}</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {saved.map(({ card }) => (
            <li key={card.id} className="h-full">
              <SavedSupplierCard supplier={card} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
