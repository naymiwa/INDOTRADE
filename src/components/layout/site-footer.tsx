import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/navigation/language-switcher";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { Logo } from "./logo";

export async function SiteFooter() {
  const t = await getTranslations("Footer");
  const nav = await getTranslations("Nav");
  const user = await getSessionUser();

  const columns = [
    {
      title: t("platform"),
      links: [
        ...(user
          ? [
              { href: "/suppliers", label: nav("discoverSuppliers") },
              { href: "/products", label: nav("exploreProducts") },
            ]
          : []),
        { href: "/#how-it-works", label: nav("howItWorks") },
        { href: "/#for-suppliers", label: nav("forSuppliers") },
      ],
    },
    {
      title: t("company"),
      links: [
        { href: "/about", label: t("about") },
        { href: "/contact", label: t("contact") },
        { href: "/privacy", label: t("privacy") },
        { href: "/terms", label: t("terms") },
      ],
    },
  ];

  return (
    <footer className="mt-auto bg-bark-800 text-white">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo inverted />
          <p className="mt-4 text-sm leading-relaxed text-white/75">{t("aboutText")}</p>
          <LanguageSwitcher tone="dark" className="mt-6" />
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-sun-400">{col.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-white/80 hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-5 text-xs text-white/65 md:flex-row md:items-center md:justify-between">
          <p>{t("rights", { year: new Date().getFullYear() })}</p>
          <p className="max-w-2xl md:text-right">{t("trustNote")}</p>
        </Container>
      </div>
    </footer>
  );
}
