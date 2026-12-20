import { Bot, Check, MapPin } from "lucide-react";
import Image from "next/image";
import { HERO_PHOTOS } from "@/lib/catalog/photos";

type Props = {
  suppliersLabel: string;
  provincesLabel: string;
  initials: string[];
  agentTitle: string;
  agentText: string;
  photoAlt: string;
  portAlt: string;
};

/** Photo collage with floating cards. Numbers come from the live database. */
export function HeroVisual({ suppliersLabel, provincesLabel, initials, agentTitle, agentText, photoAlt, portAlt }: Props) {
  return (
    <div className="relative mx-auto w-full max-w-[560px] lg:mx-0 lg:ml-auto">
      {/* Sun disc behind the photo */}
      <div aria-hidden className="absolute left-1/2 top-[8%] size-[78%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#FEC868_0%,#FDE2A9_55%,transparent_72%)] opacity-80" />

      <div className="relative ml-[8%] aspect-[4/5] w-[78%] overflow-hidden rounded-[32px] shadow-[0_24px_60px_rgb(71_60_51/0.22)]">
        <Image src={HERO_PHOTOS.main} alt={photoAlt} fill priority sizes="(min-width: 1024px) 440px, 78vw" className="object-cover" />
      </div>

      <div className="absolute bottom-[6%] left-0 aspect-[4/3] w-[38%] overflow-hidden rounded-3xl border-4 border-canvas shadow-[var(--shadow-pop)]">
        <Image src={HERO_PHOTOS.port} alt={portAlt} fill sizes="220px" className="object-cover" />
      </div>

      {/* Floating card: live supplier count */}
      <div className="animate-float absolute left-0 top-[10%] rounded-2xl border border-line bg-surface/95 px-4 py-3 shadow-[var(--shadow-pop)] backdrop-blur">
        <div className="flex -space-x-2" aria-hidden>
          {initials.map((i, n) => (
            <span
              key={i + n}
              className={["grid size-8 place-items-center rounded-full border-2 border-surface text-[11px] font-semibold text-bark-900", ["bg-sage-300", "bg-sun-300", "bg-clay-300", "bg-sage-200"][n % 4]].join(" ")}
            >
              {i}
            </span>
          ))}
        </div>
        <p className="mt-2 text-sm font-semibold text-ink">{suppliersLabel}</p>
        <p className="flex items-center gap-1 text-xs text-muted">
          <MapPin className="size-3" aria-hidden /> {provincesLabel}
        </p>
      </div>

      {/* Floating card: the human-in-the-loop agent */}
      <div className="animate-float-delayed absolute -right-1 bottom-[22%] w-[230px] rounded-2xl border border-line bg-surface/95 p-4 shadow-[var(--shadow-pop)] backdrop-blur sm:right-[-4%]">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-bark-800 text-sun-300">
            <Bot className="size-4" aria-hidden />
          </span>
          <p className="text-sm font-semibold text-ink">{agentTitle}</p>
        </div>
        <p className="mt-2 flex items-start gap-1.5 text-[13px] leading-snug text-bark-700">
          <Check className="mt-0.5 size-3.5 shrink-0 text-sage-700" aria-hidden />
          {agentText}
        </p>
      </div>
    </div>
  );
}
