import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** Horizontal scroll wrapper keeps wide tables usable on mobile. */
export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div className="relative w-full overflow-x-auto rounded-xl border border-line bg-surface">
      <table className={cn("w-full min-w-[640px] border-collapse text-sm", className)} {...props} />
    </div>
  );
}
export function Th({ className, ...props }: ComponentProps<"th">) {
  return <th scope="col" className={cn("border-b border-line bg-surface-2 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-muted", className)} {...props} />;
}
export function Td({ className, ...props }: ComponentProps<"td">) {
  return <td className={cn("border-b border-line px-4 py-3 align-top text-ink last:border-b-0", className)} {...props} />;
}
