import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/auth/guards";
import { BUYER_NAV, SUPPLIER_NAV } from "@/lib/navigation";
import { unreadCount } from "@/lib/services/messages";
import { buyerQuotesToReview, supplierPendingInvites } from "@/lib/services/rfqs";

/**
 * Workspace chrome for the protected discovery directories. Public detail
 * pages stay in the public layout; directory listings use the signed-in shell.
 */
export default async function DiscoveryAppLayout({ children }: LayoutProps<"/[locale]">) {
  const user = await requireUser();
  const buyer = user.role === "BUYER" ? user.buyerProfile : null;
  const supplier = user.role === "SUPPLIER" ? user.supplierProfile : null;

  const badges = buyer
    ? {
        rfqs: await buyerQuotesToReview(buyer.id),
        messages: await unreadCount({ role: "BUYER", userId: user.id, buyerId: buyer.id }),
      }
    : {
        incomingRfqs: await supplierPendingInvites(supplier?.id ?? ""),
        messages: await unreadCount({ role: "SUPPLIER", userId: user.id, supplierId: supplier?.id ?? "" }),
      };

  return (
    <AppShell
      items={buyer ? BUYER_NAV : SUPPLIER_NAV}
      badges={badges}
      user={{
        name: buyer?.fullName ?? supplier?.contactName ?? user.email,
        email: user.email,
        role: user.role,
        company: buyer?.companyName ?? supplier?.companyName ?? "",
      }}
      footerLink={
        supplier?.slug
          ? { href: `/suppliers/${supplier.slug}`, label: (await getTranslations("AppNav"))("publicProfile") }
          : undefined
      }
    >
      {children}
    </AppShell>
  );
}
