import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";

export function ContentPage({ title, children, note }: { title: string; children: ReactNode; note?: string }) {
  return (
    <Container className="max-w-3xl py-14 md:py-20">
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
      <div className="mt-6 space-y-5 text-[17px] leading-relaxed text-bark-700">{children}</div>
      {note && <p className="mt-10 border-t border-line pt-4 text-sm text-muted">{note}</p>}
    </Container>
  );
}
