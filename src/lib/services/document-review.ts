import "server-only";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { ReviewStatus } from "@/lib/validations/admin";

/*
 * Read models for the admin's document review.
 * PRIVATE documents are promised to be "hidden from everyone except you", so
 * they never appear here: a supplier shares a document first, then it is reviewed.
 */
export const reviewableWhere = { visibility: { not: "PRIVATE" } } satisfies Prisma.SupplierDocumentWhereInput;

const rowSelect = {
  id: true,
  name: true,
  type: true,
  certification: true,
  reviewStatus: true,
  expiryDate: true,
  createdAt: true,
  reviewedAt: true,
  supplier: { select: { companyName: true } },
} satisfies Prisma.SupplierDocumentSelect;

export type ReviewRow = Prisma.SupplierDocumentGetPayload<{ select: typeof rowSelect }>;

export function pendingReviewCount() {
  return db.supplierDocument.count({ where: { ...reviewableWhere, reviewStatus: "UPLOADED" } });
}

export async function reviewCounts(): Promise<Record<ReviewStatus, number>> {
  const rows = await db.supplierDocument.groupBy({ by: ["reviewStatus"], where: reviewableWhere, _count: { _all: true } });
  const counts = { UPLOADED: 0, REVIEWED: 0, VERIFIED: 0, REJECTED: 0 };
  for (const r of rows) counts[r.reviewStatus] = r._count._all;
  return counts;
}

/** Waiting documents come oldest first (first in, first out); decided ones newest first. */
export function listForReview(status: ReviewStatus, take = 100): Promise<ReviewRow[]> {
  return db.supplierDocument.findMany({
    where: { ...reviewableWhere, reviewStatus: status },
    orderBy: status === "UPLOADED" ? { createdAt: "asc" } : { reviewedAt: { sort: "desc", nulls: "last" } },
    take,
    select: rowSelect,
  });
}

/** Decisions made by an admin account (seeded sample states have no reviewer). */
export function recentDecisions(take = 5): Promise<ReviewRow[]> {
  return db.supplierDocument.findMany({
    where: { ...reviewableWhere, reviewStatus: { not: "UPLOADED" }, reviewedById: { not: null } },
    orderBy: { reviewedAt: "desc" },
    take,
    select: rowSelect,
  });
}

export function getForReview(id: string) {
  return db.supplierDocument.findFirst({
    where: { id, ...reviewableWhere },
    select: {
      ...rowSelect,
      fileId: true,
      issuer: true,
      documentNumber: true,
      issueDate: true,
      verificationSource: true,
      rejectionReason: true,
      reviewedBy: { select: { email: true } },
      file: { select: { mimeType: true, filename: true } },
      supplier: { select: { companyName: true, slug: true, province: true, status: true } },
    },
  });
}
