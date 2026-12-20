import type { LucideIcon } from "lucide-react";

type Step = { icon: LucideIcon; title: string; text: string };

/** Four numbered steps joined by a dashed line (desktop) — reads left to right. */
export function ProcessSteps({ steps }: { steps: Step[] }) {
  return (
    <ol className="relative grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-6">
      <span aria-hidden className="absolute left-[12%] right-[12%] top-8 hidden border-t-2 border-dashed border-sage-300 lg:block" />
      {steps.map(({ icon: Icon, title, text }, i) => (
        <li key={title} className="relative flex flex-col items-center text-center">
          <span className="relative grid size-16 place-items-center rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]">
            <Icon className="size-7 text-bark-800" strokeWidth={1.6} aria-hidden />
            <span className="absolute -left-2 -top-2 grid size-7 place-items-center rounded-full bg-sage-600 text-xs font-bold text-white">
              {String(i + 1).padStart(2, "0")}
            </span>
          </span>
          <h3 className="mt-5 text-lg font-semibold">{title}</h3>
          <p className="mt-1 max-w-[220px] text-[15px] text-muted">{text}</p>
        </li>
      ))}
    </ol>
  );
}
