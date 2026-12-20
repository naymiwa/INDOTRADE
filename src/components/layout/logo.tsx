import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

/** Wordmark + a mark of three "islands" in the brand colours. */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5 rounded-md", className)} aria-label="NusaSource home">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <rect width="32" height="32" rx="9" fill={inverted ? "#FAF9F4" : "#473C33"} />
        <ellipse cx="11" cy="20.5" rx="6" ry="3" fill="#ABC270" />
        <ellipse cx="21.5" cy="15" rx="5.5" ry="2.8" fill="#FEC868" />
        <ellipse cx="13" cy="10.5" rx="3.6" ry="2" fill="#FDA769" />
      </svg>
      <span className={cn("text-[17px] font-bold tracking-[0.08em]", inverted ? "text-white" : "text-ink")}>
        NusaSource
      </span>
    </Link>
  );
}
