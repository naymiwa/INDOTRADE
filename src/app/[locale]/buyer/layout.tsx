import { AppShell } from "@/components/layout/app-shell";
import { requireBuyer } from "@/lib/auth/guards";
import { BUYER_NAV } from "@/lib/navigation";

// Every page under /buyer is protected here on the server (role check),
// in addition to the cookie pre-check in src/proxy.ts.
export default async function BuyerLayout({ children }: LayoutProps<"/[locale]/buyer">) {
  const user = await requireBuyer();
  return (
    <AppShell
      items={BUYER_NAV}
      user={{ name: user.buyerProfile.fullName, email: user.email, role: "BUYER", company: user.buyerProfile.companyName }}
    >
      {children}
    </AppShell>
  );
}
