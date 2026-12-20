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
        "h-10 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%23473C33%22 stroke-width=%222%22 viewBox=%220 0 24 24%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:16px] bg-[right_10px_center] bg-no-repeat pr-9",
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
