/* eslint-disable @next/next/no-img-element -- served from our own /api/files route */
import { cn } from "@/lib/utils/cn";

const palette = ["bg-sage-400", "bg-sun-400", "bg-clay-400", "bg-sage-200", "bg-sun-300", "bg-clay-300"];

/** Company logo if uploaded, else initials on a deterministic brand colour. */
export function SupplierAvatar({ name, logoFileId, size = "md", className }: { name: string; logoFileId?: string | null; size?: "md" | "lg"; className?: string }) {
  const cls = cn(size === "lg" ? "size-16 rounded-2xl text-xl" : "size-11 rounded-xl text-sm", className);
  if (logoFileId) {
    return <img src={`/api/files/${logoFileId}`} alt="" className={cn(cls, "shrink-0 border border-line bg-surface object-contain")} />;
  }
  const initials = name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const color = palette[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % palette.length];
  return (
    <div aria-hidden className={cn(cls, color, "grid shrink-0 place-items-center font-bold text-bark-900")}>
      {initials}
    </div>
  );
}
