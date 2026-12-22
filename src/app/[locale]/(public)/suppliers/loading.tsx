import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <Container className="py-10 md:py-14">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="mt-3 h-5 w-full max-w-xl" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <Skeleton className="hidden h-[520px] lg:block" />
        <div>
          <Skeleton className="h-11 w-full" />
          <div className="mt-9 overflow-hidden rounded-xl border border-line bg-surface">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[65px] rounded-none border-b border-line last:border-0" />
            ))}
          </div>
        </div>
      </div>
    </Container>
  );
}
