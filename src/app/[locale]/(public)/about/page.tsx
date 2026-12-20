import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContentPage } from "@/components/layout/content-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Pages"))("aboutTitle") };
}

export default async function AboutPage() {
  const t = await getTranslations("Pages");
  return (
    <ContentPage title={t("aboutTitle")}>
      <p>{t("aboutBody")}</p>
      <h2 className="pt-4 text-xl font-semibold text-ink">{t("aboutPrinciples")}</h2>
      <ul className="list-disc space-y-2 pl-5">
        <li>{t("principle1")}</li>
        <li>{t("principle2")}</li>
        <li>{t("principle3")}</li>
      </ul>
    </ContentPage>
  );
}
