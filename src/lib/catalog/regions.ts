// Indonesian provinces (proper nouns, identical in EN and ID).
export const PROVINCES = [
  "Aceh", "North Sumatra", "West Sumatra", "Riau", "Riau Islands", "Jambi", "Bengkulu",
  "South Sumatra", "Bangka Belitung", "Lampung", "Banten", "DKI Jakarta", "West Java",
  "Central Java", "DI Yogyakarta", "East Java", "Bali", "West Nusa Tenggara",
  "East Nusa Tenggara", "West Kalimantan", "Central Kalimantan", "South Kalimantan",
  "East Kalimantan", "North Kalimantan", "North Sulawesi", "Gorontalo", "Central Sulawesi",
  "West Sulawesi", "South Sulawesi", "Southeast Sulawesi", "Maluku", "North Maluku",
  "West Papua", "Southwest Papua", "Papua", "Central Papua", "Highland Papua", "South Papua",
] as const;

/** Buyer markets offered in forms (ISO 3166-1 alpha-2). Names come from Intl.DisplayNames. */
export const COUNTRY_CODES = [
  "AE", "AU", "BE", "BR", "CA", "CH", "CN", "DE", "DK", "EG", "ES", "FR", "GB", "HK", "ID",
  "IN", "IT", "JP", "KR", "MX", "MY", "NL", "NO", "NZ", "PH", "PL", "QA", "SA", "SE", "SG",
  "TH", "TR", "TW", "US", "VN", "ZA",
] as const;

export function countryName(code: string, locale: string) {
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function sortedCountries(locale: string) {
  return COUNTRY_CODES.map((code) => ({ code, name: countryName(code, locale) })).sort((a, b) =>
    a.name.localeCompare(b.name, locale),
  );
}
