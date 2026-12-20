import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LoginForm } from "@/components/forms/login-form";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Auth"))("signIn") };
}

export default async function LoginPage({ searchParams }: PageProps<"/[locale]/login">) {
  const { next } = await searchParams;
  const t = await getTranslations("Auth");
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">{t("loginTitle")}</h1>
      <p className="mt-2 text-muted">{t("loginText")}</p>
      <div className="mt-8">
        <LoginForm
          next={typeof next === "string" ? next : undefined}
          demo={{ buyer: "buyer@demo.nusasource.test", supplier: "supplier@demo.nusasource.test", password: "Demo2026!" }}
        />
      </div>
      <p className="mt-8 text-sm text-muted">
        {t("noAccount")}{" "}
        <Link href="/register" className="font-semibold text-ink underline-offset-4 hover:underline">
          {t("createAccount")}
        </Link>
      </p>
    </>
  );
}
