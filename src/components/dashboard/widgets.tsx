import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

export function StatCard({ icon: Icon, label, value, href, tone = "sage" }: { icon: LucideIcon; label: string; value: number | string; href?: string; tone?: "sage" | "sun" | "clay" }) {
  const tones = { sage: "bg-sage-50 text-sage-700", sun: "bg-sun-100 text-bark-800", clay: "bg-clay-100 text-clay-700" };
  const body = (
    <>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", tones[tone])}>
        <Icon className="size-5" aria-hidden />
      </span>
      {/* Compact row on phones, stacked card from sm up. */}
      <span className="min-w-0 sm:mt-4 sm:block">
        <span className="block text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{value}</span>
        <span className="mt-0.5 block text-sm text-muted">{label}</span>
      </span>
    </>
  );
  const cls = "flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:block sm:p-5";
  return href ? (
    <Link href={href} className={cn(cls, "transition-colors hover:border-line-strong")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export function Panel({ title, action, children, className }: { title: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("min-w-0 rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]", className)}>
      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="text-[15px] font-semibold">{title}</h2>
        {action}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function PanelEmpty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 py-2 text-sm text-muted">
      <p>{children}</p>
      {action}
    </div>
  );
}
