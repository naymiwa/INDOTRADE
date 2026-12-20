import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

type Props = {
  page: number;
  totalPages: number;
  /** Builds the href for a page while keeping the active filters. */
  hrefFor: (page: number) => string;
  labels: { previous: string; next: string; page: string; nav: string };
};

export function Pagination({ page, totalPages, hrefFor, labels }: Props) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );
  const item = "grid h-9 min-w-9 place-items-center rounded-lg border px-2 text-sm";
  return (
    <nav aria-label={labels.nav} className="flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={cn(item, "border-line bg-surface hover:bg-surface-2")} aria-label={labels.previous}>
          <ChevronLeft className="size-4" />
        </Link>
      ) : null}
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-1.5">
          {i > 0 && p - pages[i - 1] > 1 && <span className="px-1 text-muted">…</span>}
          <Link
            href={hrefFor(p)}
            aria-label={`${labels.page} ${p}`}
            aria-current={p === page ? "page" : undefined}
            className={cn(item, p === page ? "border-bark-800 bg-bark-800 text-white" : "border-line bg-surface hover:bg-surface-2")}
          >
            {p}
          </Link>
        </span>
      ))}
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={cn(item, "border-line bg-surface hover:bg-surface-2")} aria-label={labels.next}>
          <ChevronRight className="size-4" />
        </Link>
      ) : null}
    </nav>
  );
}
