"use client";

import { AlertTriangle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("Errors");
  const tc = useTranslations("Common");
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid flex-1 place-items-center px-6 py-24 text-center">
      <div className="max-w-md">
        <div className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-error-soft text-error">
          <AlertTriangle className="size-7" aria-hidden />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("genericTitle")}</h1>
        <p className="mt-3 text-muted">{t("genericText")}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Button onClick={reset}>{tc("retry")}</Button>
          <Button variant="outline" asChild>
            <Link href="/">{t("backHome")}</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
