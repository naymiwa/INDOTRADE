import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContentPage } from "@/components/layout/content-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Pages"))("termsTitle") };
}

export default async function TermsPage() {
  const t = await getTranslations("Pages");
  return (
    <ContentPage title={t("termsTitle")} note={t("prototypeNote")}>
      <p>{t("termsBody")}</p>
    </ContentPage>
  );
}
