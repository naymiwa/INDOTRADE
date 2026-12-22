import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { certificationEvidence, missingInformation, profileEvidenceLevel } from "./evidence";
import { toNumber } from "./format";

export const PAGE_SIZE = 10;

export type SupplierFilters = {
  q?: string;
  category?: string;
  province?: string;
  certification?: string;
  evidence?: "documented" | "reviewed";
  moqMax?: number;
  moqUnit?: string;
  capacityMin?: number;
  capacityUnit?: string;
  sort?: "relevance" | "name";
  page?: number;
};

/** Documents a given viewer is allowed to know about (metadata only). */
export function visibleDocumentsWhere(isOwner = false): Prisma.SupplierDocumentWhereInput {
  return isOwner ? {} : { visibility: { in: ["PUBLIC", "BUYERS"] } };
}

function buildWhere(f: SupplierFilters): Prisma.SupplierProfileWhereInput {
  const and: Prisma.SupplierProfileWhereInput[] = [{ status: "PUBLISHED" }];
  const q = f.q?.trim();

  if (q) {
    const terms = q.split(/\s+/).filter((t) => t.length > 1).slice(0, 6);
    // Every term must match somewhere in the profile or its published products.
    for (const term of terms) {
      const contains = { contains: term, mode: "insensitive" as const };
      and.push({
        OR: [
          { companyName: contains },
          { description: contains },
          { city: contains },
          { province: contains },
          { products: { some: { status: "PUBLISHED", OR: [{ name: contains }, { description: contains }] } } },
          { categories: { some: { OR: [{ nameEn: contains }, { nameId: contains }] } } },
        ],
      });
    }
  }
  if (f.category) and.push({ categories: { some: { slug: f.category } } });
  if (f.province) and.push({ province: f.province });
  if (f.certification) {
    and.push({
      OR: [
        { declaredCertifications: { has: f.certification } },
        { documents: { some: { certification: f.certification, ...visibleDocumentsWhere() } } },
      ],
    });
  }
  if (f.evidence === "documented") {
    and.push({ documents: { some: { ...visibleDocumentsWhere(), reviewStatus: { not: "REJECTED" } } } });
  }
  if (f.evidence === "reviewed") {
    and.push({ documents: { some: { ...visibleDocumentsWhere(), reviewStatus: { in: ["REVIEWED", "VERIFIED"] } } } });
  }
  // MOQ and capacity only compare like with like (same unit).
  if (f.moqMax !== undefined && f.moqUnit) {
    and.push({ products: { some: { status: "PUBLISHED", moqUnit: f.moqUnit, moq: { lte: f.moqMax } } } });
  }
  if (f.capacityMin !== undefined && f.capacityUnit) {
    and.push({ capacityUnit: f.capacityUnit, monthlyCapacity: { gte: f.capacityMin } });
  }
  return { AND: and };
}

const cardSelect = {
  id: true,
  slug: true,
  companyName: true,
  description: true,
  province: true,
  city: true,
  businessType: true,
  yearEstablished: true,
  monthlyCapacity: true,
  capacityUnit: true,
  declaredCertifications: true,
  isDemo: true,
  logoFileId: true,
  categories: { select: { slug: true, nameEn: true, nameId: true }, orderBy: { sortOrder: "asc" } },
  products: {
    where: { status: "PUBLISHED" },
    select: {
      name: true,
      moq: true,
      moqUnit: true,
      createdAt: true,
      images: { orderBy: { sortOrder: "asc" }, take: 1, select: { fileId: true } },
    },
    orderBy: { moq: "asc" },
  },
  documents: {
    where: visibleDocumentsWhere(),
    select: { id: true, type: true, certification: true, reviewStatus: true, expiryDate: true },
  },
} satisfies Prisma.SupplierProfileSelect;

type CardRow = Prisma.SupplierProfileGetPayload<{ select: typeof cardSelect }>;

function toCard(row: CardRow) {
  const lowestMoq = row.products[0];
  // Same photo as the cover on the profile page: the oldest published product that has one.
  const cover = row.products.filter((p) => p.images.length).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())[0];
  return {
    id: row.id,
    slug: row.slug,
    companyName: row.companyName,
    description: row.description,
    province: row.province,
    city: row.city,
    businessType: row.businessType,
    yearEstablished: row.yearEstablished,
    monthlyCapacity: row.monthlyCapacity,
    capacityUnit: row.capacityUnit,
    isDemo: row.isDemo,
    logoFileId: row.logoFileId,
    coverFileId: cover?.images[0].fileId ?? null,
    categories: row.categories,
    productCount: row.products.length,
    lowestMoq: lowestMoq ? { value: lowestMoq.moq, unit: lowestMoq.moqUnit } : null,
    documentTypes: [...new Set(row.documents.map((d) => d.type))],
    evidenceLevel: profileEvidenceLevel(row.documents),
    certifications: certificationEvidence(row.declaredCertifications, row.documents),
  };
}

export type SupplierCard = ReturnType<typeof toCard>;

/** Simple, explainable relevance: name hits > product hits > description hits. */
function relevance(row: CardRow & { description: string | null }, q: string) {
  const terms = q.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
  let score = 0;
  for (const t of terms) {
    if (row.companyName.toLowerCase().includes(t)) score += 5;
    score += 3 * row.products.filter((p) => p.name.toLowerCase().includes(t)).length;
    if (row.description?.toLowerCase().includes(t)) score += 1;
  }
  return score;
}

export async function searchSuppliers(filters: SupplierFilters) {
  const page = Math.max(1, filters.page ?? 1);
  const rows = await db.supplierProfile.findMany({
    where: buildWhere(filters),
    select: cardSelect,
    orderBy: { companyName: "asc" },
  });

  // The candidate set is already filtered in SQL; ranking happens here so the
  // rule stays readable. Swap for Postgres full-text search when data grows.
  const q = filters.q?.trim();
  if (q && filters.sort !== "name") {
    rows.sort((a, b) => relevance(b, q) - relevance(a, q) || a.companyName.localeCompare(b.companyName));
  }

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const items = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(toCard);
  return { items, total, page: Math.min(page, totalPages), totalPages };
}

export async function getFeaturedSuppliers(limit = 6) {
  // Spread across regions: one profile per province first.
  const rows = await db.supplierProfile.findMany({
    where: { status: "PUBLISHED" },
    select: cardSelect,
    orderBy: { createdAt: "asc" },
  });
  const seen = new Set<string>();
  const picked: CardRow[] = [];
  for (const r of rows) {
    if (picked.length >= limit) break;
    if (!seen.has(r.province)) {
      seen.add(r.province);
      picked.push(r);
    }
  }
  return picked.map(toCard);
}

export async function getPlatformStats() {
  const [suppliers, products, provinces] = await Promise.all([
    db.supplierProfile.count({ where: { status: "PUBLISHED" } }),
    db.product.count({ where: { status: "PUBLISHED", supplier: { status: "PUBLISHED" } } }),
    db.supplierProfile.groupBy({ by: ["province"], where: { status: "PUBLISHED" } }),
  ]);
  return { suppliers, products, provinces: provinces.length };
}

export async function getCategoriesWithCounts() {
  const categories = await db.category.findMany({
    where: { parentId: null },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      nameEn: true,
      nameId: true,
      _count: { select: { products: { where: { status: "PUBLISHED", supplier: { status: "PUBLISHED" } } } } },
    },
  });
  return categories.map((c) => ({ ...c, productCount: c._count.products }));
}

export async function getSupplierFilterOptions() {
  const provinces = await db.supplierProfile.groupBy({
    by: ["province"],
    where: { status: "PUBLISHED" },
    orderBy: { province: "asc" },
  });
  return { provinces: provinces.map((p) => p.province) };
}

/**
 * Public supplier profile. `viewer` decides document visibility:
 * the owner sees everything, signed-in buyers can open BUYERS files.
 */
export async function getSupplierProfile(slug: string, viewer: { supplierId?: string; buyerId?: string } = {}) {
  const row = await db.supplierProfile.findUnique({
    where: { slug },
    include: {
      categories: { orderBy: { sortOrder: "asc" } },
      products: {
        where: { status: "PUBLISHED" },
        orderBy: { createdAt: "asc" },
        include: {
          category: true,
          attributes: { orderBy: { key: "asc" } },
          images: { orderBy: { sortOrder: "asc" }, select: { fileId: true } },
        },
      },
      documents: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!row) return null;

  const isOwner = viewer.supplierId === row.id;
  if (row.status !== "PUBLISHED" && !isOwner) return null;

  const documents = row.documents.filter((d) => isOwner || d.visibility !== "PRIVATE");
  const saved = viewer.buyerId
    ? !!(await db.savedSupplier.findUnique({
        where: { buyerId_supplierId: { buyerId: viewer.buyerId, supplierId: row.id } },
        select: { id: true },
      }))
    : false;

  return {
    id: row.id,
    slug: row.slug,
    companyName: row.companyName,
    contactName: row.contactName,
    description: row.description,
    province: row.province,
    city: row.city,
    businessType: row.businessType,
    yearEstablished: row.yearEstablished,
    website: row.website,
    employeeRange: row.employeeRange,
    monthlyCapacity: row.monthlyCapacity,
    capacityUnit: row.capacityUnit,
    facilities: row.facilities,
    customization: row.customization,
    exportMarkets: row.exportMarkets,
    isDemo: row.isDemo,
    status: row.status,
    logoFileId: row.logoFileId,
    categories: row.categories,
    isOwner,
    saved,
    canOpenBuyerFiles: isOwner || !!viewer.buyerId,
    products: row.products.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      description: p.description,
      category: p.category,
      origin: p.origin,
      moq: p.moq,
      moqUnit: p.moqUnit,
      priceMin: toNumber(p.priceMin),
      priceMax: toNumber(p.priceMax),
      currency: p.currency,
      priceUnit: p.priceUnit,
      leadTimeDays: p.leadTimeDays,
      monthlyCapacity: p.monthlyCapacity,
      capacityUnit: p.capacityUnit,
      availability: p.availability,
      attributes: p.attributes,
      imageIds: p.images.map((i) => i.fileId),
      isDemo: p.isDemo,
    })),
    documents: documents.map((d) => ({
      id: d.id,
      fileId: d.fileId,
      name: d.name,
      type: d.type,
      certification: d.certification,
      issuer: d.issuer,
      issueDate: d.issueDate,
      expiryDate: d.expiryDate,
      reviewStatus: d.reviewStatus,
      verificationSource: d.verificationSource,
      visibility: d.visibility,
    })),
    certifications: certificationEvidence(row.declaredCertifications, documents),
    missing: missingInformation({
      yearEstablished: row.yearEstablished,
      monthlyCapacity: row.monthlyCapacity,
      facilities: row.facilities,
      exportMarkets: row.exportMarkets,
      description: row.description,
      documentCount: documents.length,
      productCount: row.products.length,
    }),
  };
}

export type SupplierProfileView = NonNullable<Awaited<ReturnType<typeof getSupplierProfile>>>;

export async function getProvinceCounts() {
  const rows = await db.supplierProfile.groupBy({
    by: ["province"],
    where: { status: "PUBLISHED" },
    _count: { _all: true },
  });
  return rows.map((r) => ({ province: r.province, count: r._count._all }));
}

/** The buyer's shortlist, newest first. Only suppliers that are still published. */
export async function getSavedSuppliers(buyerId: string) {
  const rows = await db.savedSupplier.findMany({
    where: { buyerId, supplier: { status: "PUBLISHED" } },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true, supplier: { select: cardSelect } },
  });
  return rows.map((r) => ({ savedAt: r.createdAt, card: toCard(r.supplier) }));
}

/** IDs of the suppliers a buyer has saved, for list-row save state. */
export async function getSavedSupplierIds(buyerId: string) {
  const rows = await db.savedSupplier.findMany({
    where: { buyerId },
    select: { supplierId: true },
  });
  return new Set(rows.map((r) => r.supplierId));
}
