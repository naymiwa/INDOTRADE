import { Compass } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("Errors");
  return (
    <main className="grid flex-1 place-items-center px-6 py-24 text-center">
      <div className="max-w-md">
        <div className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-sage-50 text-sage-700">
          <Compass className="size-7" aria-hidden />
        </div>
        <p className="text-sm font-semibold text-sage-700">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("notFoundTitle")}</h1>
        <p className="mt-3 text-muted">{t("notFoundText")}</p>
        <Button asChild className="mt-8">
          <Link href="/">{t("backHome")}</Link>
        </Button>
      </div>
    </main>
  );
}
