import { MailX } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Auth"))("forgotTitle") };
}

/** Honest placeholder: no email provider is configured, so no fake "link sent" message. */
export default async function ForgotPasswordPage() {
  const t = await getTranslations("Auth");
  return (
    <>
      <div className="mb-6 grid size-12 place-items-center rounded-xl bg-sun-100 text-bark-800">
        <MailX className="size-6" aria-hidden />
      </div>
      <h1 className="text-3xl font-semibold tracking-tight">{t("forgotTitle")}</h1>
      <h2 className="mt-4 font-semibold">{t("forgotUnavailable")}</h2>
      <p className="mt-2 leading-relaxed text-muted">{t("forgotText")}</p>
      <Button asChild variant="outline" className="mt-8">
        <Link href="/login">{t("backToLogin")}</Link>
      </Button>
    </>
  );
}
