import { Check } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Logo } from "@/components/layout/logo";
import { LanguageSwitcher } from "@/components/navigation/language-switcher";
import { redirect } from "@/i18n/navigation";
import { dashboardPathFor } from "@/lib/auth/guards";
import { getSessionUser } from "@/lib/auth/session";

export default async function AuthLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  // Signed-in users have nothing to do on login/register pages.
  const user = await getSessionUser();
  if (user) redirect({ href: dashboardPathFor(user.role), locale });

  const t = await getTranslations("Auth");
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_minmax(420px,520px)]">
      <div className="flex flex-col px-4 py-6 sm:px-8 lg:px-16">
        <div className="flex items-center justify-between">
          <Logo />
          <LanguageSwitcher />
        </div>
        <main id="main" className="mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-center py-10">
          {children}
        </main>
      </div>
      <aside className="relative hidden overflow-hidden bg-bark-800 p-12 text-white lg:flex lg:flex-col lg:justify-end">
        <div aria-hidden className="absolute -right-24 -top-24 size-96 rounded-full bg-sage-400/25 blur-2xl" />
        <div aria-hidden className="absolute -left-16 top-1/3 size-64 rounded-full bg-sun-400/15 blur-2xl" />
        <div className="relative">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight">{t("asideTitle")}</h2>
          <ul className="mt-8 space-y-4">
            {[t("asidePoint1"), t("asidePoint2"), t("asidePoint3")].map((p) => (
              <li key={p} className="flex items-start gap-3 text-white/90">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-sage-400 text-bark-900">
                  <Check className="size-4" aria-hidden />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
