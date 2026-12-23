import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

const SAIL_LARGE = "M214 34C300 82 330 150 306 226Q262 238 214 236Z";
const SAIL_SMALL = "M186 90C128 128 98 174 98 226Q140 236 186 236Z";
const HULL = "M30 226C74 258 120 264 200 264S328 252 374 206C364 292 316 336 244 336H160C96 336 48 298 30 226Z";
const PETAL = "M0-6C21-18 21-36 0-46C-21-36-21-18 0-6Z";

/**
 * Batik boat: a kawung flower on the large sail, a parang stripe on the small
 * one. This is the simplified version for small sizes. `src/app/icon.svg`,
 * `favicon.ico` and `apple-icon.png` show the same drawing.
 */
function LogoMark({ inverted, className }: { inverted: boolean; className?: string }) {
  const tile = inverted ? "#FAF9F4" : "#473C33";
  const boat = inverted ? "#473C33" : "#FAF9F4";
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden>
      <rect width="400" height="400" rx="112" fill={tile} />
      <g transform="translate(200 200) scale(.76) translate(-202 -184)" strokeLinejoin="round" strokeLinecap="round">
        <path d={SAIL_LARGE} fill="#ABC270" stroke="#ABC270" strokeWidth="16" />
        <path d={SAIL_SMALL} fill={boat} stroke={boat} strokeWidth="16" />
        <path d={HULL} fill={boat} />
        <g fill={tile}>
          {[45, 135, 225, 315].map((angle) => (
            <path key={angle} d={PETAL} transform={`translate(260 168) rotate(${angle})`} />
          ))}
        </g>
        <path d="M118 208C146 204 146 172 172 164" fill="none" stroke={tile} strokeWidth="14" />
      </g>
    </svg>
  );
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5 rounded-md", className)} aria-label="NusaSource home">
      <LogoMark inverted={inverted} className="size-10 shrink-0" />
      <span className={cn("text-[17px] font-bold tracking-[0.08em]", inverted ? "text-white" : "text-ink")}>
        NusaSource
      </span>
    </Link>
  );
}
