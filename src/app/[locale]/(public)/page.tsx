import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";

// Temporary foundation check — replaced by the landing page in Phase 3.
export default async function HomePage() {
  const t = await getTranslations("Home");
  return (
    <Container className="py-24">
      <h1 className="text-5xl font-semibold tracking-tight">{t("heroTitle")}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{t("heroText")}</p>
    </Container>
  );
}
