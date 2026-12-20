import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContentPage } from "@/components/layout/content-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Pages"))("privacyTitle") };
}

export default async function PrivacyPage() {
  const t = await getTranslations("Pages");
  return (
    <ContentPage title={t("privacyTitle")} note={t("prototypeNote")}>
      <p>{t("privacyBody")}</p>
    </ContentPage>
  );
}
