/* eslint-disable @next/next/no-img-element -- images are served from our own /api/files route */
import { categoryVisual } from "@/lib/catalog/visuals";
import { cn } from "@/lib/utils/cn";

/**
 * Product photo when the supplier uploaded one; otherwise a neutral category
 * visual.
 */
export function ProductVisual({
  imageId,
  categorySlug,
  alt,
  className,
}: {
  imageId: string | null;
  categorySlug: string;
  alt: string;
  className?: string;
}) {
  if (imageId) {
    return (
      <div className={cn("relative aspect-[4/3] overflow-hidden bg-surface-2", className)}>
        <img src={`/api/files/${imageId}`} alt={alt} loading="lazy" className="size-full object-cover" />
      </div>
    );
  }
  const { icon: Icon, tint, ink } = categoryVisual(categorySlug);
  const patternId = `dots-${categorySlug}-${alt.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className={cn("relative grid aspect-[4/3] place-items-center overflow-hidden", tint, className)}>
      <svg className="absolute inset-0 size-full opacity-[0.35]" aria-hidden>
        <defs>
          <pattern id={patternId} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="currentColor" className={ink} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
      <Icon className={cn("relative size-12 stroke-[1.25]", ink)} aria-hidden />
    </div>
  );
}
