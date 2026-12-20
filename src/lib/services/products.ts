import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { toNumber } from "./format";

export const PRODUCT_PAGE_SIZE = 12;

export type ProductFilters = {
  q?: string;
  category?: string;
  province?: string;
  supplier?: string;
  moqMax?: number;
  moqUnit?: string;
  sort?: "relevance" | "name" | "moq";
  page?: number;
};

function buildWhere(f: ProductFilters): Prisma.ProductWhereInput {
  const and: Prisma.ProductWhereInput[] = [{ status: "PUBLISHED", supplier: { status: "PUBLISHED" } }];
  const terms = (f.q ?? "").trim().split(/\s+/).filter((t) => t.length > 1).slice(0, 6);
  for (const term of terms) {
    const contains = { contains: term, mode: "insensitive" as const };
    and.push({
      OR: [
        { name: contains },
        { description: contains },
        { origin: contains },
        { supplier: { companyName: contains } },
        { attributes: { some: { value: contains } } },
      ],
    });
  }
  if (f.category) and.push({ category: { slug: f.category } });
  if (f.province) and.push({ supplier: { province: f.province } });
  if (f.supplier) and.push({ supplier: { slug: f.supplier } });
  if (f.moqMax !== undefined && f.moqUnit) and.push({ moqUnit: f.moqUnit, moq: { lte: f.moqMax } });
  return { AND: and };
}

const productSelect = {
  id: true,
  slug: true,
  name: true,
  description: true,
  origin: true,
  moq: true,
  moqUnit: true,
  priceMin: true,
  priceMax: true,
  currency: true,
  priceUnit: true,
  leadTimeDays: true,
  availability: true,
  isDemo: true,
  category: { select: { slug: true, nameEn: true, nameId: true } },
  supplier: { select: { slug: true, companyName: true, province: true, isDemo: true } },
  images: { orderBy: { sortOrder: "asc" }, take: 1, select: { fileId: true } },
} satisfies Prisma.ProductSelect;

type Row = Prisma.ProductGetPayload<{ select: typeof productSelect }>;

function toCard(p: Row) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    origin: p.origin,
    moq: p.moq,
    moqUnit: p.moqUnit,
    priceMin: toNumber(p.priceMin),
    priceMax: toNumber(p.priceMax),
    currency: p.currency,
    priceUnit: p.priceUnit,
    leadTimeDays: p.leadTimeDays,
    availability: p.availability,
    isDemo: p.isDemo,
    category: p.category,
    supplier: p.supplier,
    imageId: p.images[0]?.fileId ?? null,
  };
}
export type ProductCardData = ReturnType<typeof toCard>;

export async function searchProducts(f: ProductFilters) {
  const page = Math.max(1, f.page ?? 1);
  const where = buildWhere(f);
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    f.sort === "moq" ? [{ moqUnit: "asc" }, { moq: "asc" }] : f.sort === "name" ? [{ name: "asc" }] : [{ createdAt: "asc" }];

  let rows = await db.product.findMany({ where, select: productSelect, orderBy });

  const q = f.q?.trim().toLowerCase();
  if (q && (!f.sort || f.sort === "relevance")) {
    const terms = q.split(/\s+/).filter((t) => t.length > 1);
    const score = (r: Row) =>
      terms.reduce((s, t) => s + (r.name.toLowerCase().includes(t) ? 3 : 0) + (r.description.toLowerCase().includes(t) ? 1 : 0), 0);
    rows = [...rows].sort((a, b) => score(b) - score(a));
  }

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / PRODUCT_PAGE_SIZE));
  const items = rows.slice((page - 1) * PRODUCT_PAGE_SIZE, page * PRODUCT_PAGE_SIZE).map(toCard);
  return { items, total, page: Math.min(page, totalPages), totalPages };
}

export async function getProductFilterOptions() {
  const [suppliers, provinces] = await Promise.all([
    db.supplierProfile.findMany({
      where: { status: "PUBLISHED", products: { some: { status: "PUBLISHED" } } },
      select: { slug: true, companyName: true },
      orderBy: { companyName: "asc" },
    }),
    db.supplierProfile.groupBy({ by: ["province"], where: { status: "PUBLISHED" }, orderBy: { province: "asc" } }),
  ]);
  return { suppliers, provinces: provinces.map((p) => p.province) };
}
