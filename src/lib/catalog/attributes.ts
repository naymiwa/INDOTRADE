import type { CategorySlug } from "./categories";

/*
 * Category-aware product specifications. Instead of one rigid form, each
 * category lists the attributes that matter for it. Labels live in the
 * translation files under "Attributes.<key>".
 */
export type AttributeDef = { key: string; unit?: string; placeholder?: string };

const common: AttributeDef[] = [{ key: "packaging" }, { key: "shelfLife" }];

export const CATEGORY_ATTRIBUTES: Record<CategorySlug, AttributeDef[]> = {
  "agriculture-food": [
    { key: "variety" },
    { key: "grade" },
    { key: "moisture", unit: "%" },
    ...common,
  ],
  "coffee-cocoa": [
    { key: "variety" },
    { key: "process" },
    { key: "grade" },
    { key: "altitude", unit: "masl" },
    { key: "moisture", unit: "%" },
    { key: "packaging" },
  ],
  "coconut-natural": [
    { key: "form" },
    { key: "grade" },
    { key: "moisture", unit: "%" },
    ...common,
  ],
  "furniture-home": [
    { key: "material" },
    { key: "finish" },
    { key: "dimensions", unit: "cm" },
    { key: "assembly" },
    { key: "packaging" },
  ],
  "textile-apparel": [
    { key: "fabric" },
    { key: "gsm", unit: "g/m²" },
    { key: "technique" },
    { key: "sizeRange" },
    { key: "packaging" },
  ],
  "footwear-leather": [
    { key: "material" },
    { key: "sole" },
    { key: "sizeRange" },
    { key: "technique" },
  ],
  "industrial-manufacturing": [
    { key: "material" },
    { key: "standard" },
    { key: "dimensions" },
    { key: "finish" },
  ],
  "other-products": [{ key: "material" }, { key: "dimensions" }, { key: "packaging" }],
};

export const ALL_ATTRIBUTE_KEYS = [
  "variety", "grade", "moisture", "packaging", "shelfLife", "process", "altitude",
  "form", "material", "finish", "dimensions", "assembly", "fabric", "gsm",
  "technique", "sizeRange", "sole", "standard",
] as const;

export function attributesFor(slug: string): AttributeDef[] {
  return CATEGORY_ATTRIBUTES[slug as CategorySlug] ?? CATEGORY_ATTRIBUTES["other-products"];
}
