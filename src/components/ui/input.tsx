import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export const fieldBase =
  "w-full rounded-[10px] border border-line-strong bg-surface px-3 text-sm text-ink placeholder:text-subtle transition-colors hover:border-bark-700/40 focus-visible:border-bark-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sun-400/70 disabled:cursor-not-allowed disabled:bg-surface-2 aria-[invalid=true]:border-error";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(fieldBase, "h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(fieldBase, "min-h-24 py-2.5 leading-relaxed", className)} {...props} />;
}

export function NativeSelect({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        fieldBase,
        "select-chevron h-10 appearance-none pr-9",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Checkbox({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      type="checkbox"
      className={cn("size-4 shrink-0 rounded border-line-strong accent-bark-800", className)}
      {...props}
    />
  );
}
