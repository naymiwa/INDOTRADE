/* eslint-disable @next/next/no-img-element -- images are served from our own /api/files route */
import { categoryVisual } from "@/lib/catalog/visuals";
import { cn } from "@/lib/utils/cn";

/**
 * Product photo when the supplier uploaded one; otherwise a neutral category
 * visual. Demo listings may use free stock photos, always labelled via photoNote.
 */
export function ProductVisual({
  imageId,
  categorySlug,
  alt,
  noImageLabel,
  photoNote,
  className,
}: {
  imageId: string | null;
  categorySlug: string;
  alt: string;
  noImageLabel: string;
  /** Shown on demo listings, whose photos are free stock images, not the supplier's own. */
  photoNote?: string;
  className?: string;
}) {
  if (imageId) {
    return (
      <div className={cn("relative aspect-[4/3] overflow-hidden bg-surface-2", className)}>
        <img src={`/api/files/${imageId}`} alt={alt} loading="lazy" className="size-full object-cover" />
        {photoNote && <span className="absolute bottom-2 left-2 rounded-md bg-surface/90 px-1.5 py-0.5 text-[11px] text-muted">{photoNote}</span>}
      </div>
    );
  }
  const { icon: Icon, tint, ink } = categoryVisual(categorySlug);
  return (
    <div className={cn("relative grid aspect-[4/3] place-items-center overflow-hidden", tint, className)}>
      <svg className="absolute inset-0 size-full opacity-[0.35]" aria-hidden>
        <defs>
          <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="currentColor" className={ink} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots)" />
      </svg>
      <Icon className={cn("relative size-12 stroke-[1.25]", ink)} aria-hidden />
      <span className="absolute bottom-2 left-2 rounded-md bg-surface/85 px-1.5 py-0.5 text-[11px] text-muted">{noImageLabel}</span>
    </div>
  );
}
