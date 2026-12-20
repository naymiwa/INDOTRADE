import { Skeleton } from "@/components/ui/skeleton";

/** Shown inside the buyer/supplier shell while a page's data loads, so every click gets instant feedback. */
export function WorkspaceLoading() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="flex items-end justify-between gap-4">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="hidden h-10 w-32 sm:block" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-[62px]" />
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    </div>
  );
}
