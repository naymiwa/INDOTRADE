"use client";

/*
 * Section nav for the supplier detail page: anchor links that become active
 * on click (and stay that way — no scroll-spy) and scroll smoothly to the
 * section. scroll-margin-top on the sections keeps headings clear of the
 * sticky chrome.
 */
import { useState } from "react";
import { cn } from "@/lib/utils/cn";

export function SectionNav({
  sections,
  ariaLabel,
  className,
}: {
  sections: { id: string; label: string }[];
  ariaLabel: string;
  className?: string;
}) {
  const [active, setActive] = useState<string | null>(null);

  function onClick(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
    e.preventDefault();
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    // Keep the hash shareable without triggering a jump-scroll.
    window.history.replaceState(null, "", `#${id}`);
  }

  return (
    <nav aria-label={ariaLabel} className={cn("min-w-0 flex-1", className)}>
      <ul className="flex h-full items-stretch gap-0.5 overflow-x-auto">
        {sections.map((s) => {
          const isActive = active === s.id;
          return (
            <li key={s.id} className="flex">
              <a
                href={`#${s.id}`}
                onClick={(e) => onClick(e, s.id)}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "relative flex items-center whitespace-nowrap px-3 text-sm font-medium transition-colors",
                  "after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-sage-600 after:transition-opacity",
                  isActive ? "text-ink after:opacity-100" : "text-bark-700 hover:text-ink after:opacity-0",
                )}
              >
                {s.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
