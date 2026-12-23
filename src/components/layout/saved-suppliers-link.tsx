"use client";

import { Bookmark } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

/** Icon-only shortcut to the buyer's saved suppliers, next to the notification bell. */
export function SavedSuppliersLink() {
  const t = useTranslations("AppNav");
  const active = usePathname() === "/buyer/saved";
  return (
    <Link
      href="/buyer/saved"
      aria-label={t("saved")}
      title={t("saved")}
      aria-current={active ? "page" : undefined}
      className={cn("grid size-9 place-items-center rounded-[10px] transition-colors hover:bg-surface-2", active && "bg-surface-2")}
    >
      <Bookmark className={cn("size-[18px] text-bark-700", active && "fill-sun-400")} aria-hidden />
    </Link>
  );
}
