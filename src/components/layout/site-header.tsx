import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/navigation/language-switcher";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { NavLinks } from "@/components/navigation/nav-links";
import { UserMenu } from "@/components/navigation/user-menu";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { Logo } from "./logo";

export async function SiteHeader() {
  const t = await getTranslations("Nav");
  const user = await getSessionUser();

  const items = [
    ...(user
      ? [
          { href: "/suppliers", label: t("discoverSuppliers") },
          { href: "/products", label: t("exploreProducts") },
        ]
      : []),
    { href: "/#how-it-works", label: t("howItWorks") },
    { href: "/#for-suppliers", label: t("forSuppliers") },
  ];

  const name = user?.buyerProfile?.fullName ?? user?.supplierProfile?.contactName ?? user?.email ?? "";
  const dashboard = user?.role === "SUPPLIER" ? "/supplier/dashboard" : "/buyer/dashboard";

  const authActions = user ? (
    <Button asChild variant="dark" size="md">
      <Link href={dashboard}>{t("dashboard")}</Link>
    </Button>
  ) : (
    <>
      <Button asChild variant="outline">
        <Link href="/login">{t("signIn")}</Link>
      </Button>
      <Button asChild>
        <Link href="/register">{t("getStarted")}</Link>
      </Button>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/90 backdrop-blur supports-[backdrop-filter]:bg-canvas/80">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm">
        {t("skipToContent")}
      </a>
      <Container className="flex h-16 items-center gap-6">
        <Logo />
        <nav aria-label={t("main")} className="hidden flex-1 lg:block">
          <NavLinks items={items} className="flex items-center gap-1" />
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LanguageSwitcher className="hidden sm:inline-flex" />
          {user ? (
            <UserMenu name={name} email={user.email} role={user.role} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">{authActions}</div>
          )}
          <MobileNav items={items} footer={<div className="flex flex-col gap-2 [&>*]:w-full">{authActions}</div>} />
        </div>
      </Container>
    </header>
  );
}
