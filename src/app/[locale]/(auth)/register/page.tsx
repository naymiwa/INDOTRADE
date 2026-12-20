import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { RegisterForm } from "@/components/forms/register-form";
import { Link } from "@/i18n/navigation";
import { sortedCountries } from "@/lib/catalog/regions";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Auth"))("createAccount") };
}

export default async function RegisterPage({ searchParams }: PageProps<"/[locale]/register">) {
  const { role } = await searchParams;
  const t = await getTranslations("Auth");
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">{t("registerTitle")}</h1>
      <p className="mt-2 text-muted">{t("registerText")}</p>
      <div className="mt-8">
        <RegisterForm initialRole={role === "supplier" ? "SUPPLIER" : "BUYER"} countries={sortedCountries(await getLocale())} />
      </div>
      <p className="mt-8 text-sm text-muted">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-semibold text-ink underline-offset-4 hover:underline">
          {t("signIn")}
        </Link>
      </p>
    </>
  );
}
