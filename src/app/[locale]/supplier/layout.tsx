import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/layout/app-shell";
import { requireSupplier } from "@/lib/auth/guards";
import { SUPPLIER_NAV } from "@/lib/navigation";
import { unreadCount } from "@/lib/services/messages";
import { supplierPendingInvites } from "@/lib/services/rfqs";

export default async function SupplierLayout({ children }: LayoutProps<"/[locale]/supplier">) {
  const user = await requireSupplier();
  const [t, pending, unread] = await Promise.all([
    getTranslations("AppNav"),
    supplierPendingInvites(user.supplierProfile.id),
    unreadCount({ role: "SUPPLIER", userId: user.id, supplierId: user.supplierProfile.id }),
  ]);
  return (
    <AppShell
      items={SUPPLIER_NAV}
      badges={{ incomingRfqs: pending, messages: unread }}
      user={{ name: user.supplierProfile.contactName, email: user.email, role: "SUPPLIER", company: user.supplierProfile.companyName }}
      footerLink={{ href: `/suppliers/${user.supplierProfile.slug}`, label: t("publicProfile") }}
    >
      {children}
    </AppShell>
  );
}
