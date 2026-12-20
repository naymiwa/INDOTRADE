import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium leading-5 [&_svg]:size-3.5",
  {
    variants: {
      tone: {
        neutral: "border-line bg-surface-2 text-bark-700",
        sage: "border-sage-200 bg-sage-50 text-sage-800",
        sun: "border-sun-300 bg-sun-100 text-bark-800",
        clay: "border-clay-300 bg-clay-100 text-clay-700",
        success: "border-success/25 bg-success-soft text-success",
        warning: "border-warning/25 bg-warning-soft text-warning",
        error: "border-error/25 bg-error-soft text-error",
        info: "border-info/25 bg-info-soft text-info",
        outline: "border-line-strong bg-transparent text-muted",
        demo: "border-dashed border-clay-400 bg-clay-100/60 text-clay-700",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export function Badge({ className, tone, ...props }: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
