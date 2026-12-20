import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/layout/app-shell";
import { requireSupplier } from "@/lib/auth/guards";
import { SUPPLIER_NAV } from "@/lib/navigation";

export default async function SupplierLayout({ children }: LayoutProps<"/[locale]/supplier">) {
  const user = await requireSupplier();
  const t = await getTranslations("AppNav");
  return (
    <AppShell
      items={SUPPLIER_NAV}
      user={{ name: user.supplierProfile.contactName, email: user.email, role: "SUPPLIER", company: user.supplierProfile.companyName }}
      footerLink={{ href: `/suppliers/${user.supplierProfile.slug}`, label: t("publicProfile") }}
    >
      {children}
    </AppShell>
  );
}
