import "server-only";
import { db } from "@/lib/db";
import { toNumber } from "./format";

/*
 * Read models for the supplier's own workspace. Every query is scoped by the
 * supplierId taken from the session, so one supplier can never load another
 * supplier's draft product or private document by guessing an id.
 */

export async function getOwnProfile(supplierId: string) {
  return db.supplierProfile.findUniqueOrThrow({
    where: { id: supplierId },
    include: {
      categories: { select: { slug: true } },
      _count: { select: { products: true, documents: true } },
    },
  });
}

export async function listOwnProducts(supplierId: string) {
  const rows = await db.product.findMany({
    where: { supplierId },
    orderBy: [{ updatedAt: "desc" }],
    select: {
      id: true,
      name: true,
      status: true,
      moq: true,
      moqUnit: true,
      priceMin: true,
      priceMax: true,
      currency: true,
      priceUnit: true,
      availability: true,
      isDemo: true,
      updatedAt: true,
      category: { select: { slug: true, nameEn: true, nameId: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1, select: { fileId: true } },
    },
  });
  return rows.map((p) => ({ ...p, priceMin: toNumber(p.priceMin), priceMax: toNumber(p.priceMax) }));
}

/** null when the product does not exist OR belongs to someone else (same answer on purpose). */
export async function getOwnProduct(supplierId: string, productId: string) {
  const p = await db.product.findFirst({
    where: { id: productId, supplierId },
    include: {
      category: { select: { slug: true } },
      attributes: true,
      images: { orderBy: { sortOrder: "asc" }, select: { id: true, fileId: true } },
    },
  });
  if (!p) return null;
  return { ...p, priceMin: toNumber(p.priceMin), priceMax: toNumber(p.priceMax) };
}

export async function listOwnDocuments(supplierId: string) {
  return db.supplierDocument.findMany({
    where: { supplierId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      fileId: true,
      name: true,
      type: true,
      certification: true,
      issuer: true,
      documentNumber: true,
      issueDate: true,
      expiryDate: true,
      reviewStatus: true,
      verificationSource: true,
      rejectionReason: true,
      visibility: true,
      createdAt: true,
      file: { select: { filename: true, mimeType: true, size: true } },
    },
  });
}
