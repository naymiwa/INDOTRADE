import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

/** Pill tabs that filter a list through the ?status= query parameter. */
export function StatusTabs({ label, base, current, tabs }: { label: string; base: string; current: string; tabs: { key: string; label: string; count: number }[] }) {
  return (
    <nav aria-label={label} className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.key === "all" ? base : `${base}?status=${tab.key}`}
          aria-current={current === tab.key ? "page" : undefined}
          className={cn(
            "whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
            current === tab.key ? "bg-bark-800 text-white" : "text-bark-700 hover:bg-surface-2",
          )}
        >
          {tab.label} <span className={current === tab.key ? "text-sun-400" : "text-muted"}>{tab.count}</span>
        </Link>
      ))}
    </nav>
  );
}
