import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/layout/app-shell";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getSessionUser } from "@/lib/auth/session";
import { ADMIN_NAV, BUYER_NAV, SUPPLIER_NAV } from "@/lib/navigation";
import { pendingReviewCount } from "@/lib/services/document-review";
import { unreadCount } from "@/lib/services/messages";
import { buyerQuotesToReview, supplierPendingInvites } from "@/lib/services/rfqs";

/**
 * Chrome for the discovery directories and the supplier detail page:
 * signed-in users get the workspace shell, guests keep the public
 * header/footer — supplier profiles are public (SEO, "sign in to source").
 * The listing pages additionally enforce auth via requireUser in the page.
 */
export default async function DiscoveryAppLayout({ children }: LayoutProps<"/[locale]">) {
  const user = await getSessionUser();

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main id="main" className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>
        <SiteFooter />
      </div>
    );
  }

  const buyer = user.role === "BUYER" ? user.buyerProfile : null;
  const supplier = user.role === "SUPPLIER" ? user.supplierProfile : null;

  const badges = buyer
    ? {
        rfqs: await buyerQuotesToReview(buyer.id),
        messages: await unreadCount({ role: "BUYER", userId: user.id, buyerId: buyer.id }),
      }
    : user.role === "ADMIN"
    ? { reviewQueue: await pendingReviewCount() }
    : {
        incomingRfqs: await supplierPendingInvites(supplier?.id ?? ""),
        messages: await unreadCount({ role: "SUPPLIER", userId: user.id, supplierId: supplier?.id ?? "" }),
      };

  return (
    <AppShell
      items={buyer ? BUYER_NAV : user.role === "ADMIN" ? ADMIN_NAV : SUPPLIER_NAV}
      badges={badges}
      user={{
        name: buyer?.fullName ?? supplier?.contactName ?? user.email,
        email: user.email,
        role: user.role,
        company: buyer?.companyName ?? supplier?.companyName ?? "NusaSource",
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
