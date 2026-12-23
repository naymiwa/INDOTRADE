import { ArrowUpRight, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { signOut } from "@/actions/auth";
import { getTranslations } from "next-intl/server";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { LanguageSwitcher } from "@/components/navigation/language-switcher";
import { UserMenu } from "@/components/navigation/user-menu";
import { Link } from "@/i18n/navigation";
import type { AppNavItem, Role } from "@/lib/navigation";
import { AppMobileNav } from "./app-mobile-nav";
import { AppSidebarNav } from "./app-sidebar";
import { SavedSuppliersLink } from "./saved-suppliers-link";
import { Logo } from "./logo";

type Props = {
  items: AppNavItem[];
  user: {
    name: string;
    email: string;
    role: Role;
    company: string;
  };
  badges?: Partial<Record<AppNavItem["label"], number>>;
  children: ReactNode;
};

/** Workspace layout for every role: sidebar on desktop, drawer on mobile. */
export async function AppShell({
  items,
  user,
  badges,
  children,
}: Props) {
  const t = await getTranslations("AppNav");
  const tn = await getTranslations("Nav");
  // The account summary links to the role's own profile page.
  const profile =
    user.role === "BUYER"
      ? { href: "/buyer/profile", label: t("profile") }
      : user.role === "SUPPLIER"
        ? { href: "/supplier/profile", label: t("companyProfile") }
        : null;
  return (
    <div className="flex min-h-screen">
      {/* Outer aside stretches the full page height (background); the inner panel stays in view. */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface lg:block">
        <div className="sticky top-0 flex h-screen flex-col px-4 py-5">
          <Logo className="px-2" />
          <div className="mb-2 mt-4 border-t border-line" />
          <nav aria-label={t("workspace")} className="flex-1">
            <AppSidebarNav items={items} badges={badges} />
          </nav>
          <div className="space-y-1 border-t border-line pt-4 text-sm">
            {/* Account summary links to the role's profile; sign-out sits beside it. */}
            <div className="flex items-center gap-1 px-1 pb-1 pt-2">
              {profile ? (
                <Link
                  href={profile.href}
                  aria-label={profile.label}
                  className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-surface-2"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-sage-400 text-xs font-bold text-bark-900">
                    {user.company.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("")}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold text-ink">{user.company}</span>
                    <span className="block text-xs text-muted">{tn(`account_${user.role}`)}</span>
                  </span>
                </Link>
              ) : (
                <div className="flex min-w-0 flex-1 items-center gap-2.5 p-1.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-sage-400 text-xs font-bold text-bark-900">
                    {user.company.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("")}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold text-ink">{user.company}</span>
                    <span className="block text-xs text-muted">{tn(`account_${user.role}`)}</span>
                  </span>
                </div>
              )}
              <form action={signOut}>
                <button
                  type="submit"
                  aria-label={tn("signOut")}
                  className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-ink"
                >
                  <LogOut className="size-4" aria-hidden />
                </button>
              </form>
            </div>
            <Link
              href="/"
              className="flex items-center justify-between rounded-lg px-3 py-2 text-bark-700 hover:bg-surface-2"
            >
              {t("backToSite")} <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur sm:px-6 lg:px-10">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
          >
            {tn("skipToContent")}
          </a>
          <AppMobileNav items={items} badges={badges} />
          {/* Phones show the mark only, so the header icons fit. */}
          <div className="lg:hidden">
            <Logo className="max-sm:[&>span]:hidden" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            {user.role === "BUYER" && <SavedSuppliersLink />}
            <NotificationBell />
            <LanguageSwitcher className="hidden sm:inline-flex" />
            <UserMenu name={user.name} email={user.email} role={user.role} />
          </div>
        </header>
        <main
          id="main"
          className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
