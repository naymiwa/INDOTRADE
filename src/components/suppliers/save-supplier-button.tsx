"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { toggleSavedSupplier } from "@/actions/saved-suppliers";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export function SaveSupplierButton({
  supplierId,
  initialSaved,
  size,
  iconOnly = false,
  className,
}: {
  supplierId: string;
  initialSaved: boolean;
  size?: "sm" | "md";
  /** Renders a square icon-only button (label stays available as aria-label/title). */
  iconOnly?: boolean;
  className?: string;
}) {
  const t = useTranslations("SupplierProfile");
  const [saved, setSaved] = useState(initialSaved);
  const [pending, startTransition] = useTransition();

  function onClick() {
    const previous = saved;
    setSaved(!previous); // optimistic
    startTransition(async () => {
      const res = await toggleSavedSupplier({ supplierId });
      if (!res.ok) {
        setSaved(previous);
        toast.error(t("saveError"));
        return;
      }
      setSaved(res.saved);
      toast.success(res.saved ? t("savedToast") : t("removedToast"));
    });
  }

  const label = saved ? t("saved") : t("save");

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      onClick={onClick}
      disabled={pending}
      aria-pressed={saved}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      className={cn(
        "w-full",
        // Saved state gets a clearly distinct sage fill; unsaved stays neutral outline.
        saved
          ? "border-sage-300 bg-sage-100 text-sage-700 hover:bg-sage-200 hover:text-sage-700"
          : "[&>svg]:text-muted",
        iconOnly && (size === "sm" ? "w-8 px-0" : "w-10 px-0"),
        className,
      )}
    >
      {saved ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
      {!iconOnly && label}
    </Button>
  );
}
