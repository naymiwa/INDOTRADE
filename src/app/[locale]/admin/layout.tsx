import { AppShell } from "@/components/layout/app-shell";
import { requireAdmin } from "@/lib/auth/guards";
import { ADMIN_NAV } from "@/lib/navigation";
import { pendingReviewCount } from "@/lib/services/document-review";

export default async function AdminLayout({ children }: LayoutProps<"/[locale]/admin">) {
  const user = await requireAdmin();
  return (
    <AppShell
      items={ADMIN_NAV}
      badges={{ reviewQueue: await pendingReviewCount() }}
      user={{ name: user.email, email: user.email, role: "ADMIN", company: "NusaSource" }}
    >
      {children}
    </AppShell>
  );
}
