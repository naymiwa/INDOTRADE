"use client";

import { Eye, EyeOff, Globe2, Rocket } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { setProfilePublication } from "@/actions/supplier-profile";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { initialFormState } from "@/lib/validations/form";
import { cn } from "@/lib/utils/cn";

/** Status strip at the top of the company profile page: draft ↔ published. */
export function PublishPanel({ published, slug }: { published: boolean; slug: string }) {
  const t = useTranslations("SupplierEdit");
  const [state, action, pending] = useActionState(setProfilePublication.bind(null, !published), initialFormState);
  useEffect(() => {
    if (state.ok && state.message) toast.success(t(state.message === "published" ? "publishedToast" : "unpublishedToast"));
  }, [state, t]);
  const missing = state.errors?.missing ?? [];

  return (
    <section
      className={cn(
        "flex flex-col gap-4 rounded-2xl border p-5 md:flex-row md:items-center",
        published ? "border-sage-200 bg-sage-50" : "border-sun-300 bg-sun-100/60",
      )}
      aria-live="polite"
    >
      <div className={cn("grid size-11 shrink-0 place-items-center rounded-xl", published ? "bg-sage-400 text-bark-900" : "bg-sun-400 text-bark-900")}>
        {published ? <Globe2 className="size-5" aria-hidden /> : <EyeOff className="size-5" aria-hidden />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{published ? t("liveTitle") : t("draftTitle")}</p>
        <p className="text-sm text-bark-700">{published ? t("liveText") : t("draftText")}</p>
        {missing.length > 0 && (
          <p role="alert" className="mt-1 text-sm font-medium text-error">
            {t("publishMissing", { fields: missing.map((m) => t(m === "categories" ? "need_categories" : "need_description")).join(", ") })}
          </p>
        )}
      </div>
      <form action={action} className="flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href={`/suppliers/${slug}`}>
            <Eye aria-hidden /> {published ? t("viewPublic") : t("preview")}
          </Link>
        </Button>
        <Button type="submit" size="sm" variant={published ? "ghost" : "dark"} loading={pending}>
          {!published && <Rocket aria-hidden />}
          {published ? t("unpublish") : t("publish")}
        </Button>
      </form>
    </section>
  );
}
