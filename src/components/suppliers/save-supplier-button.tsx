"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { toggleSavedSupplier } from "@/actions/saved-suppliers";
import { Button } from "@/components/ui/button";

export function SaveSupplierButton({ supplierId, initialSaved }: { supplierId: string; initialSaved: boolean }) {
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

  return (
    <Button type="button" variant="outline" onClick={onClick} disabled={pending} aria-pressed={saved} className="w-full">
      {saved ? <BookmarkCheck className="text-sage-700" aria-hidden /> : <Bookmark aria-hidden />}
      {saved ? t("saved") : t("save")}
    </Button>
  );
}
