// Enumerated option keys; labels are translated under the matching namespace.
export const BUYER_BUSINESS_TYPES = [
  "importer", "distributor", "wholesaler", "retailer", "manufacturer", "procurement", "other",
] as const;

export const SUPPLIER_BUSINESS_TYPES = [
  "manufacturer", "exporter", "cooperative", "trading", "sme", "producer", "other",
] as const;

export const UNITS = ["kg", "ton", "pcs", "sets", "m", "m2", "pairs", "boxes", "containers"] as const;

export const CURRENCIES = ["USD", "EUR", "IDR", "JPY", "SGD", "AUD"] as const;

export const INCOTERMS = ["EXW", "FCA", "FOB", "CFR", "CIF", "DAP", "DDP"] as const;

/** Certification keys buyers can require and suppliers can declare. */
export const CERTIFICATIONS = [
  "halal", "organic", "haccp", "iso9001", "iso22000", "svlk", "fsc", "fairtrade", "rainforest",
  "bpom", "sni", "oekotex",
] as const;
export type CertificationKey = (typeof CERTIFICATIONS)[number];

export const EMPLOYEE_RANGES = ["1-10", "11-50", "51-200", "201-500", "500+"] as const;
