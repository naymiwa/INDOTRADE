import { GRATICULE_PATH, INDONESIA_PATH, ISLAND_LABELS, MAP_SIZE, NEIGHBOUR_PATH, PROVINCE_PINS, SEA_LABELS } from "./indonesia-map-data";

const ID_NAMES: Record<string, string> = {
  Sumatra: "Sumatera",
  Java: "Jawa",
  "Indian Ocean": "Samudra Hindia",
  "Java Sea": "Laut Jawa",
  "Banda Sea": "Laut Banda",
  "Pacific Ocean": "Samudra Pasifik",
  "South China Sea": "Laut Cina Selatan",
};

type Props = {
  counts: { province: string; count: number }[];
  label: string;
  legend: string;
  source: string;
  locale: string;
};

/**
 * Geographic map of Indonesia (Natural Earth coastlines, Mercator) with one pin
 * per province that has published supplier profiles, placed at the provincial
 * capital and sized by the live count.
 */
export function ArchipelagoMap({ counts, label, legend, source, locale }: Props) {
  const name = (n: string) => (locale === "id" ? (ID_NAMES[n] ?? n) : n);
  const max = Math.max(1, ...counts.map((c) => c.count));
  const pins = counts
    .filter((c) => c.count > 0 && PROVINCE_PINS[c.province])
    .sort((a, b) => a.count - b.count); // big pins drawn last, on top

  return (
    <svg viewBox={`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`} role="img" aria-label={label} className="h-auto w-full">
      <defs>
        <linearGradient id="map-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6F3EA" />
          <stop offset="1" stopColor="#EFEADD" />
        </linearGradient>
        <pattern id="map-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#473C33" strokeOpacity="0.07" strokeWidth="2" />
        </pattern>
      </defs>

      <rect width={MAP_SIZE.width} height={MAP_SIZE.height} rx="18" fill="url(#map-sea)" />
      <path d={GRATICULE_PATH} fill="none" stroke="#473C33" strokeOpacity="0.08" strokeDasharray="2 5" />

      {SEA_LABELS.map((s) => (
        <text key={s.name} x={s.at[0]} y={s.at[1]} textAnchor="middle" fontSize="13" fontStyle="italic" fill="#8a8273" letterSpacing="1.5" className="font-serif">
          {name(s.name)}
        </text>
      ))}

      {/* Neighbouring countries, for context only */}
      <path d={NEIGHBOUR_PATH} fill="#E4DED0" />
      <path d={NEIGHBOUR_PATH} fill="url(#map-hatch)" />

      {/* Indonesia */}
      <path d={INDONESIA_PATH} fill="#DCE7BE" stroke="#7d9147" strokeWidth="0.8" strokeLinejoin="round" />

      {ISLAND_LABELS.map((l) => (
        <text key={l.name} x={l.at[0]} y={l.at[1]} textAnchor="middle" fontSize="12" fontWeight="600" letterSpacing="2" fill="#5f6f36" fillOpacity="0.85" style={{ textTransform: "uppercase" }}>
          {name(l.name)}
        </text>
      ))}

      {pins.map(({ province, count }) => {
        const [x, y] = PROVINCE_PINS[province];
        const r = 9 + (count / max) * 7;
        return (
          <g key={province}>
            <title>{`${province}: ${count}`}</title>
            <circle cx={x} cy={y} r={r + 7} fill="#FEC868" fillOpacity="0.35" />
            <circle cx={x} cy={y} r={r} fill="#473C33" stroke="#FFFFFF" strokeWidth="2.5" />
            <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#FFFFFF">
              {count}
            </text>
          </g>
        );
      })}

      {/* Legend + north arrow */}
      <g transform={`translate(24 ${MAP_SIZE.height - 30})`}>
        <circle cx="8" cy="0" r="8" fill="#473C33" stroke="#FFFFFF" strokeWidth="2" />
        <text x="24" y="4.5" fontSize="13" fill="#473C33">
          {legend}
        </text>
      </g>
      <text x={MAP_SIZE.width - 20} y={MAP_SIZE.height - 18} textAnchor="end" fontSize="10.5" fill="#8a8273">
        {source}
      </text>
      <g transform={`translate(${MAP_SIZE.width - 36} 40)`} fill="#473C33">
        <path d="M0 -16 L7 6 L0 2 L-7 6 Z" />
        <text y="22" textAnchor="middle" fontSize="11" fontWeight="700">
          N
        </text>
      </g>
    </svg>
  );
}
