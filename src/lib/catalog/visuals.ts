import { Armchair, Coffee, Factory, Footprints, Package, Shirt, TreePalm, Wheat, type LucideIcon } from "lucide-react";

/** One restrained visual per category: an icon and a soft tint from the brand palette. */
export const CATEGORY_VISUALS: Record<string, { icon: LucideIcon; tint: string; ink: string }> = {
  "agriculture-food": { icon: Wheat, tint: "bg-sun-100", ink: "text-bark-700" },
  "coffee-cocoa": { icon: Coffee, tint: "bg-clay-100", ink: "text-clay-700" },
  "coconut-natural": { icon: TreePalm, tint: "bg-sage-100", ink: "text-sage-800" },
  "furniture-home": { icon: Armchair, tint: "bg-bark-100", ink: "text-bark-800" },
  "textile-apparel": { icon: Shirt, tint: "bg-sage-50", ink: "text-sage-700" },
  "footwear-leather": { icon: Footprints, tint: "bg-clay-100", ink: "text-bark-700" },
  "industrial-manufacturing": { icon: Factory, tint: "bg-surface-2", ink: "text-bark-700" },
  "other-products": { icon: Package, tint: "bg-sun-100", ink: "text-bark-700" },
};

export function categoryVisual(slug: string) {
  return CATEGORY_VISUALS[slug] ?? CATEGORY_VISUALS["other-products"];
}
