import "server-only";
import { db } from "@/lib/db";
import type { Role } from "@/lib/navigation";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 4 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const DOCUMENT_TYPES = ["application/pdf", "image/jpeg", "image/png"] as const;

type Viewer = { userId: string; role: Role; supplierId?: string } | null;

/*
 * Who may download a stored file?
 *   product image / logo → anyone, if the product or profile is published (or you own it)
 *   document             → PUBLIC: anyone · BUYERS: signed-in buyers and admins · PRIVATE: owner only
 */
export async function getFileForViewer(fileId: string, viewer: Viewer) {
  const file = await db.storedFile.findUnique({
    where: { id: fileId },
    include: {
      productImage: { include: { product: { select: { status: true, supplier: { select: { status: true } } } } } },
      supplierLogo: { select: { status: true } },
      document: { select: { visibility: true } },
    },
  });
  if (!file) return null;

  const isOwner = viewer?.userId === file.ownerUserId;
  if (isOwner) return file;

  if (file.purpose === "PRODUCT_IMAGE") {
    const p = file.productImage?.product;
    return p && p.status === "PUBLISHED" && p.supplier.status === "PUBLISHED" ? file : null;
  }
  if (file.purpose === "LOGO") {
    return file.supplierLogo?.status === "PUBLISHED" ? file : null;
  }
  const visibility = file.document?.visibility;
  if (visibility === "PUBLIC") return file;
  if (visibility === "BUYERS" && (viewer?.role === "BUYER" || viewer?.role === "ADMIN")) return file;
  return null;
}
