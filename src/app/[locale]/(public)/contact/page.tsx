import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContentPage } from "@/components/layout/content-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Pages"))("contactTitle") };
}

export default async function ContactPage() {
  const t = await getTranslations("Pages");
  return (
    <ContentPage title={t("contactTitle")} note={t("prototypeNote")}>
      <p>{t("contactBody")}</p>
    </ContentPage>
  );
}
