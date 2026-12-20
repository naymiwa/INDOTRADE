import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

const STEPS = ["DRAFT", "OPEN", "RESPONSES_RECEIVED", "UNDER_REVIEW", "ACCEPTED"] as const;

/** Where the RFQ is in its life. A closed RFQ shows where it stopped. */
export function RfqTimeline({ status }: { status: string }) {
  const t = useTranslations("RfqTimeline");
  const closed = status === "CLOSED";
  const reached = closed ? 1 : STEPS.indexOf(status as (typeof STEPS)[number]);
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label={t("label")}>
      {STEPS.map((s, i) => {
        const done = i < reached || (i === reached && s === "ACCEPTED");
        const current = i === reached && !done;
        return (
          <li key={s} className="flex flex-col gap-1.5" aria-current={current ? "step" : undefined}>
            <span className={cn("h-1.5 rounded-full", done ? "bg-sage-500" : current ? (closed ? "bg-line-strong" : "bg-sun-400") : "bg-line")} />
            <span className={cn("flex items-center gap-1 text-[11px] leading-tight sm:text-xs", done || current ? "font-medium text-ink" : "text-subtle")}>
              {done && <Check className="size-3 shrink-0 text-sage-600" aria-hidden />}
              {t(s)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
