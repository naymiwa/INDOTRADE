import "server-only";
import { CATEGORY_SEED, categoryName } from "@/lib/catalog/categories";
import type { ProductFormValues } from "@/components/forms/product-form";
import { getOwnProduct } from "./supplier-workspace";

export const formCategories = (locale: string) => CATEGORY_SEED.map((c) => ({ slug: c.slug, name: categoryName(c, locale) }));

const s = (v: string | number | null | undefined) => (v === null || v === undefined ? "" : String(v));

export function emptyProduct(profile: { city: string | null; province: string; categories: { slug: string }[] }): ProductFormValues {
  return {
    id: null,
    category: profile.categories[0]?.slug ?? CATEGORY_SEED[0].slug,
    name: "",
    description: "",
    origin: profile.city ? `${profile.city}, ${profile.province}` : profile.province,
    moq: "",
    moqUnit: "kg",
    priceMin: "",
    priceMax: "",
    currency: "USD",
    priceUnit: "",
    leadTimeDays: "",
    monthlyCapacity: "",
    capacityUnit: "",
    availability: "AVAILABLE",
    status: "DRAFT",
    attributes: {},
    images: [],
  };
}

export function productToForm(p: NonNullable<Awaited<ReturnType<typeof getOwnProduct>>>): ProductFormValues {
  return {
    id: p.id,
    category: p.category.slug,
    name: p.name,
    description: p.description,
    origin: p.origin,
    moq: s(p.moq),
    moqUnit: p.moqUnit,
    priceMin: s(p.priceMin),
    priceMax: s(p.priceMax),
    currency: p.currency,
    priceUnit: s(p.priceUnit),
    leadTimeDays: s(p.leadTimeDays),
    monthlyCapacity: s(p.monthlyCapacity),
    capacityUnit: s(p.capacityUnit),
    availability: p.availability,
    status: p.status,
    attributes: Object.fromEntries(p.attributes.map((a) => [a.key, a.value])),
    images: p.images,
  };
}
