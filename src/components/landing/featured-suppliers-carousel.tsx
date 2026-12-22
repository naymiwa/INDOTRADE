"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { SupplierCard } from "@/components/suppliers/supplier-card";
import type { SupplierCard as SupplierCardData } from "@/lib/services/suppliers";
import { cn } from "@/lib/utils/cn";

/**
 * Centered stacked-deck carousel for featured suppliers.
 * Shows the active card centered with its previous/next neighbours peeking
 * behind it, wrapping around so index 0 has cards on both sides.
 */
export function FeaturedSuppliersCarousel({
  suppliers,
  savedSupplierIds,
}: {
  suppliers: SupplierCardData[];
  savedSupplierIds?: string[];
}) {
  const t = useTranslations("Home");
  const [index, setIndex] = useState(0);
  const savedIds = new Set(savedSupplierIds ?? []);

  if (suppliers.length === 0) return null;

  const total = suppliers.length;

  function go(direction: 1 | -1) {
    setIndex((current) => (current + direction + total) % total);
  }

  return (
    <div className="mt-10">
      <div
        className="grid"
        aria-roledescription="carousel"
        aria-label={t("featuredTitle")}
      >
        <div className="mx-auto grid w-full max-w-md">
          {suppliers.map((supplier, i) => {
            let offset = i - index;
            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;

            const isActive = offset === 0;
            const visible = Math.abs(offset) <= 1;

            const style: React.CSSProperties = !visible
              ? {
                  opacity: 0,
                  transform: `translateX(${offset < 0 ? "-120%" : "120%"}) scale(0.82)`,
                  zIndex: 0,
                  pointerEvents: "none",
                }
              : isActive
                ? {
                    opacity: 1,
                    transform: "translateX(0) scale(1)",
                    zIndex: 20,
                    pointerEvents: "auto",
                  }
                : {
                    opacity: 0.55,
                    transform: `translateX(${offset < 0 ? "-82%" : "82%"}) scale(0.86)`,
                    zIndex: 10,
                    pointerEvents: "none",
                  };

            return (
              <div
                key={supplier.id}
                className="col-start-1 row-start-1 transition-all duration-300 ease-out"
                style={style}
                aria-hidden={isActive ? undefined : true}
                inert={isActive ? undefined : true}
              >
                <SupplierCard
                  supplier={supplier}
                  save={
                    savedSupplierIds
                      ? { saved: savedIds.has(supplier.id) }
                      : undefined
                  }
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={t("previousSupplier")}
          className="grid size-9 place-items-center rounded-full border border-line-strong bg-surface text-bark-800 transition-colors hover:border-sage-600 hover:bg-sage-50 hover:text-sage-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bark-800 focus-visible:ring-offset-2"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <div className="flex items-center gap-1.5">
          {suppliers.map((supplier, i) => (
            <button
              key={supplier.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={t("showSupplier", { n: i + 1, total })}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "h-2 rounded-full transition-all duration-200",
                i === index
                  ? "w-6 bg-sage-600"
                  : "w-2 bg-line-strong hover:bg-muted",
              )}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={t("nextSupplier")}
          className="grid size-9 place-items-center rounded-full border border-line-strong bg-surface text-bark-800 transition-colors hover:border-sage-600 hover:bg-sage-50 hover:text-sage-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bark-800 focus-visible:ring-offset-2"
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {t("showSupplier", { n: index + 1, total })}
      </p>
    </div>
  );
}
