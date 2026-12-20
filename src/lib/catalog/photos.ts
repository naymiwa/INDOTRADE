import type { CategorySlug } from "./categories";

/*
 * Marketing photos shipped in /public/images. They illustrate categories and
 * the platform; they are never shown as a specific supplier's product.
 * Sources and licences: public/images/CREDITS.md
 */
export const HERO_PHOTOS = {
  main: "/images/hero/main.jpg",
  port: "/images/hero/port.jpg",
} as const;

export const CTA_PHOTO = "/images/cta/supplier.jpg";

export const CATEGORY_PHOTOS: Record<CategorySlug, string> = {
  "agriculture-food": "/images/categories/agriculture-food.jpg",
  "coffee-cocoa": "/images/categories/coffee-cocoa.jpg",
  "coconut-natural": "/images/categories/coconut-natural.jpg",
  "furniture-home": "/images/categories/furniture-home.jpg",
  "textile-apparel": "/images/categories/textile-apparel.jpg",
  "footwear-leather": "/images/categories/footwear-leather.jpg",
  "industrial-manufacturing": "/images/categories/industrial-manufacturing.jpg",
  "other-products": "/images/categories/other-products.jpg",
};

export function categoryPhoto(slug: string) {
  return CATEGORY_PHOTOS[slug as CategorySlug] ?? CATEGORY_PHOTOS["other-products"];
}
