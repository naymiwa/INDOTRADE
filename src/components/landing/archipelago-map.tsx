/*
 * Stylised (not geographic) map of the archipelago. Pins are placed per
 * province and sized by the live number of published supplier profiles.
 */
const PIN: Record<string, [number, number]> = {
  Aceh: [48, 46], "North Sumatra": [78, 76], "West Sumatra": [96, 112], Riau: [118, 92], "Riau Islands": [150, 70],
  Jambi: [126, 122], Bengkulu: [118, 142], "South Sumatra": [142, 140], "Bangka Belitung": [172, 122], Lampung: [160, 166],
  Banten: [180, 182], "DKI Jakarta": [192, 178], "West Java": [208, 186], "Central Java": [240, 188], "DI Yogyakarta": [238, 197],
  "East Java": [282, 193], Bali: [318, 198], "West Nusa Tenggara": [342, 201], "East Nusa Tenggara": [384, 207],
  "West Kalimantan": [214, 92], "Central Kalimantan": [250, 112], "South Kalimantan": [276, 128], "East Kalimantan": [288, 78],
  "North Kalimantan": [272, 46], "North Sulawesi": [412, 100], Gorontalo: [394, 106], "Central Sulawesi": [366, 112],
  "West Sulawesi": [350, 134], "South Sulawesi": [356, 156], "Southeast Sulawesi": [396, 150], Maluku: [452, 138],
  "North Maluku": [446, 96], "West Papua": [496, 112], "Southwest Papua": [490, 124], Papua: [548, 130],
  "Central Papua": [530, 140], "Highland Papua": [552, 146], "South Papua": [560, 162],
};

export function ArchipelagoMap({ counts, label }: { counts: { province: string; count: number }[]; label: string }) {
  const max = Math.max(1, ...counts.map((c) => c.count));
  return (
    <svg viewBox="0 0 600 240" role="img" aria-label={label} className="h-auto w-full">
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M42 40 L150 152" stroke="#ABC270" strokeOpacity="0.55" strokeWidth="30" />
        <path d="M176 183 L300 194" stroke="#ABC270" strokeOpacity="0.55" strokeWidth="15" />
        <path d="M362 72 L374 122 L352 162 M374 122 L414 102 M374 122 L400 152" stroke="#FEC868" strokeOpacity="0.75" strokeWidth="12" />
        <path d="M486 118 Q530 96 572 132 Q548 168 500 140 Z" fill="#FDA769" fillOpacity="0.45" stroke="#FDA769" strokeOpacity="0.45" strokeWidth="8" />
      </g>
      <ellipse cx="252" cy="92" rx="56" ry="50" fill="#ABC270" fillOpacity="0.4" />
      {[[318, 198, 6], [340, 201, 6], [362, 204, 5], [386, 207, 7], [446, 96, 5], [452, 138, 6], [168, 120, 5]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#FEC868" fillOpacity="0.7" />
      ))}
      {counts.map(({ province, count }) => {
        const pos = PIN[province];
        if (!pos) return null;
        const r = 5 + (count / max) * 6;
        return (
          <g key={province}>
            <title>{`${province}: ${count}`}</title>
            <circle cx={pos[0]} cy={pos[1]} r={r + 4} fill="#473C33" fillOpacity="0.12" />
            <circle cx={pos[0]} cy={pos[1]} r={r} fill="#473C33" stroke="#FAF9F4" strokeWidth="2" />
            <text x={pos[0]} y={pos[1] + 3.5} textAnchor="middle" fontSize="9" fontWeight="700" fill="#FAF9F4">
              {count}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
