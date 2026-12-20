import { AppShell } from "@/components/layout/app-shell";
import { requireBuyer } from "@/lib/auth/guards";
import { BUYER_NAV } from "@/lib/navigation";
import { unreadCount } from "@/lib/services/messages";
import { buyerQuotesToReview } from "@/lib/services/rfqs";

// Every page under /buyer is protected here on the server (role check),
// in addition to the cookie pre-check in src/proxy.ts.
export default async function BuyerLayout({ children }: LayoutProps<"/[locale]/buyer">) {
  const user = await requireBuyer();
  const [quotes, unread] = await Promise.all([
    buyerQuotesToReview(user.buyerProfile.id),
    unreadCount({ role: "BUYER", userId: user.id, buyerId: user.buyerProfile.id }),
  ]);
  return (
    <AppShell
      items={BUYER_NAV}
      badges={{ rfqs: quotes, messages: unread }}
      user={{ name: user.buyerProfile.fullName, email: user.email, role: "BUYER", company: user.buyerProfile.companyName }}
    >
      {children}
    </AppShell>
  );
}
