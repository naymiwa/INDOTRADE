// Canonical top-level categories. Seeded into the Category table; the slug is
// the stable key used in URLs, filters and AI matching.
export const CATEGORY_SEED = [
  { slug: "agriculture-food", nameEn: "Agriculture & Food", nameId: "Pertanian & Pangan" },
  { slug: "coffee-cocoa", nameEn: "Coffee & Cocoa", nameId: "Kopi & Kakao" },
  { slug: "coconut-natural", nameEn: "Coconut & Natural Products", nameId: "Kelapa & Produk Alami" },
  { slug: "furniture-home", nameEn: "Furniture & Home Living", nameId: "Furnitur & Perlengkapan Rumah" },
  { slug: "textile-apparel", nameEn: "Textile & Apparel", nameId: "Tekstil & Pakaian" },
  { slug: "footwear-leather", nameEn: "Footwear & Leather", nameId: "Alas Kaki & Kulit" },
  { slug: "industrial-manufacturing", nameEn: "Industrial & Manufacturing", nameId: "Industri & Manufaktur" },
  { slug: "other-products", nameEn: "Other Products", nameId: "Produk Lainnya" },
] as const;

export type CategorySlug = (typeof CATEGORY_SEED)[number]["slug"];

export function categoryName(c: { nameEn: string; nameId: string }, locale: string) {
  return locale === "id" ? c.nameId : c.nameEn;
}

export const CATEGORY_SLUGS = CATEGORY_SEED.map((c) => c.slug) as unknown as readonly [CategorySlug, ...CategorySlug[]];
