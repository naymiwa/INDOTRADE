import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { ACTIVE_RFQ_STATUSES } from "@/lib/validations/rfq";
import { profileEvidenceLevel } from "./evidence";
import { toNumber } from "./format";
import { visibleDocumentsWhere } from "./suppliers";

/*
 * RFQ read models. Access rules live in the WHERE clauses:
 *
 *   buyer    → rfq.buyerId = my buyerProfile.id
 *   supplier → an RfqInvite row for (rfq, me) exists AND the RFQ is not a draft
 *
 * Anything else returns null, which pages turn into a 404.
 */

export type RfqFilter = "all" | "active" | "DRAFT" | "ACCEPTED" | "CLOSED";

function buyerFilter(f: RfqFilter): Prisma.RfqWhereInput {
  if (f === "active") return { status: { in: [...ACTIVE_RFQ_STATUSES] } };
  if (f === "all") return {};
  return { status: f };
}

export async function listBuyerRfqs(buyerId: string, filter: RfqFilter = "all") {
  const [rows, counts] = await Promise.all([
    db.rfq.findMany({
      where: { buyerId, ...buyerFilter(filter) },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        status: true,
        origin: true,
        quantity: true,
        unit: true,
        destinationCountry: true,
        deliveryDate: true,
        updatedAt: true,
        category: { select: { slug: true, nameEn: true, nameId: true } },
        _count: { select: { invites: true, quotations: { where: { status: { not: "WITHDRAWN" } } } } },
      },
    }),
    db.rfq.groupBy({ by: ["status"], where: { buyerId }, _count: true }),
  ]);
  const byStatus = Object.fromEntries(counts.map((c) => [c.status, c._count])) as Record<string, number>;
  const total = counts.reduce((s, c) => s + c._count, 0);
  return {
    rows,
    counts: {
      all: total,
      active: ACTIVE_RFQ_STATUSES.reduce((s, k) => s + (byStatus[k] ?? 0), 0),
      DRAFT: byStatus.DRAFT ?? 0,
      ACCEPTED: byStatus.ACCEPTED ?? 0,
      CLOSED: byStatus.CLOSED ?? 0,
    },
  };
}

const supplierCard = {
  id: true,
  slug: true,
  companyName: true,
  province: true,
  logoFileId: true,
  isDemo: true,
} satisfies Prisma.SupplierProfileSelect;

export async function getBuyerRfq(buyerId: string, rfqId: string) {
  const rfq = await db.rfq.findFirst({
    where: { id: rfqId, buyerId },
    include: {
      category: { select: { slug: true, nameEn: true, nameId: true } },
      product: { select: { name: true, supplier: { select: { slug: true } } } },
      invites: { orderBy: { createdAt: "asc" }, include: { supplier: { select: supplierCard } } },
      quotations: {
        where: { status: { not: "WITHDRAWN" } },
        orderBy: { createdAt: "asc" },
        include: {
          supplier: {
            select: {
              ...supplierCard,
              documents: { where: visibleDocumentsWhere(), select: { id: true, certification: true, reviewStatus: true, expiryDate: true } },
            },
          },
        },
      },
      conversations: { select: { id: true, supplierId: true } },
    },
  });
  if (!rfq) return null;
  return {
    ...rfq,
    quotations: rfq.quotations.map((q) => ({
      ...q,
      unitPrice: toNumber(q.unitPrice)!,
      evidence: profileEvidenceLevel(q.supplier.documents),
      certifications: [...new Set(q.supplier.documents.filter((d) => d.reviewStatus !== "REJECTED").map((d) => d.certification).filter(Boolean))] as string[],
    })),
  };
}

/** Comparison highlights. Prices are compared only within the same currency. */
export function compareQuotations(quotes: { id: string; unitPrice: number; currency: string; leadTimeDays: number }[]) {
  const currencies = new Set(quotes.map((q) => q.currency));
  const sameCurrency = currencies.size === 1;
  const lowest = sameCurrency && quotes.length > 1 ? quotes.reduce((a, b) => (b.unitPrice < a.unitPrice ? b : a)).id : null;
  const fastest = quotes.length > 1 ? quotes.reduce((a, b) => (b.leadTimeDays < a.leadTimeDays ? b : a)).id : null;
  return { sameCurrency, lowest, fastest };
}

/** Suppliers a buyer can invite: published, in the RFQ category. */
export async function invitableSuppliers(buyerId: string) {
  const rows = await db.supplierProfile.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { companyName: "asc" },
    select: {
      ...supplierCard,
      categories: { select: { slug: true } },
      savedBy: { where: { buyerId }, select: { id: true } },
    },
  });
  return rows.map(({ categories, savedBy, ...s }) => ({ ...s, categories: categories.map((c) => c.slug), saved: savedBy.length > 0 }));
}

// ───────────────────────── Supplier side ─────────────────────────

export type InviteFilter = "all" | "PENDING" | "ACCEPTED" | "DECLINED";

export async function listSupplierInvites(supplierId: string, filter: InviteFilter = "all") {
  const base: Prisma.RfqInviteWhereInput = { supplierId, rfq: { status: { not: "DRAFT" } } };
  const [rows, counts] = await Promise.all([
    db.rfqInvite.findMany({
      where: { ...base, ...(filter === "all" ? {} : { status: filter }) },
      orderBy: { createdAt: "desc" },
      select: {
        status: true,
        createdAt: true,
        rfq: {
          select: {
            id: true,
            title: true,
            status: true,
            quantity: true,
            unit: true,
            destinationCountry: true,
            deliveryDate: true,
            requiredCertifications: true,
            buyer: { select: { companyName: true, country: true } },
            category: { select: { slug: true } },
            quotations: { where: { supplierId }, select: { status: true, unitPrice: true, currency: true } },
          },
        },
      },
    }),
    db.rfqInvite.groupBy({ by: ["status"], where: base, _count: true }),
  ]);
  const by = Object.fromEntries(counts.map((c) => [c.status, c._count])) as Record<string, number>;
  return {
    rows: rows.map((r) => ({
      ...r,
      quotation: r.rfq.quotations[0] ? { ...r.rfq.quotations[0], unitPrice: toNumber(r.rfq.quotations[0].unitPrice)! } : null,
    })),
    counts: { all: counts.reduce((s, c) => s + c._count, 0), PENDING: by.PENDING ?? 0, ACCEPTED: by.ACCEPTED ?? 0, DECLINED: by.DECLINED ?? 0 },
  };
}

export async function getSupplierRfq(supplierId: string, rfqId: string) {
  const invite = await db.rfqInvite.findUnique({
    where: { rfqId_supplierId: { rfqId, supplierId } },
    include: {
      rfq: {
        include: {
          category: { select: { slug: true, nameEn: true, nameId: true } },
          // Buyers share company facts, never their email or phone.
          buyer: { select: { companyName: true, country: true, businessType: true } },
          quotations: { where: { supplierId } },
          conversations: { where: { supplierId }, select: { id: true } },
        },
      },
    },
  });
  if (!invite || invite.rfq.status === "DRAFT") return null;
  const { quotations, ...rfq } = invite.rfq;
  const q = quotations[0];
  return {
    invite: { status: invite.status, respondedAt: invite.respondedAt },
    rfq,
    quotation: q ? { ...q, unitPrice: toNumber(q.unitPrice)! } : null,
  };
}

/** Counts for sidebar badges. */
export async function buyerQuotesToReview(buyerId: string) {
  return db.quotation.count({ where: { status: "SUBMITTED", rfq: { buyerId, status: { in: [...ACTIVE_RFQ_STATUSES] } } } });
}
export async function supplierPendingInvites(supplierId: string) {
  return db.rfqInvite.count({ where: { supplierId, status: "PENDING", rfq: { status: { in: [...ACTIVE_RFQ_STATUSES] } } } });
}
