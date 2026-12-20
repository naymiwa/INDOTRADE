"use client";

import { SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Filters are a sidebar on desktop and a toggle panel on small screens. */
export function FilterShell({ activeCount, children }: { activeCount: number; children: ReactNode }) {
  const t = useTranslations("Discovery");
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="filters"
        className="flex w-full items-center justify-between rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold lg:hidden"
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="size-4" aria-hidden /> {t("showFilters")}
        </span>
        {activeCount > 0 && <span className="rounded-md bg-sun-400 px-2 py-0.5 text-xs text-bark-900">{activeCount}</span>}
      </button>
      <div id="filters" className={cn("mt-3 lg:mt-0 lg:block", open ? "block" : "hidden")}>
        {children}
      </div>
    </div>
  );
}
