import "server-only";
import { db } from "@/lib/db";
import { missingInformation } from "./evidence";

const ACTIVE_RFQ = ["OPEN", "RESPONSES_RECEIVED", "UNDER_REVIEW"] as const;

export type ActivityItem =
  | { kind: "quote"; at: Date; rfqId: string; rfq: string; party: string }
  | { kind: "rfq"; at: Date; rfqId: string; rfq: string }
  | { kind: "invite"; at: Date; rfqId: string; rfq: string; party: string }
  | { kind: "message"; at: Date; conversationId: string; party: string };

export async function getBuyerDashboard(buyerId: string) {
  const [recentRfqs, activeRfqs, quotesToReview, savedCount, quotes, submitted, messages] = await Promise.all([
    db.rfq.findMany({
      where: { buyerId },
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        status: true,
        quantity: true,
        unit: true,
        destinationCountry: true,
        updatedAt: true,
        _count: { select: { quotations: true } },
      },
    }),
    db.rfq.count({ where: { buyerId, status: { in: [...ACTIVE_RFQ] } } }),
    db.quotation.count({ where: { status: "SUBMITTED", rfq: { buyerId, status: { in: [...ACTIVE_RFQ] } } } }),
    db.savedSupplier.count({ where: { buyerId } }),
    db.quotation.findMany({
      where: { rfq: { buyerId } },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: { createdAt: true, rfq: { select: { id: true, title: true } }, supplier: { select: { companyName: true } } },
    }),
    db.rfq.findMany({
      where: { buyerId, submittedAt: { not: null } },
      orderBy: { submittedAt: "desc" },
      take: 4,
      select: { id: true, title: true, submittedAt: true },
    }),
    db.message.findMany({
      where: { conversation: { buyerId }, sender: { role: "SUPPLIER" } },
      orderBy: { createdAt: "desc" },
      take: 4,
      select: { createdAt: true, conversationId: true, conversation: { select: { supplier: { select: { companyName: true } } } } },
    }),
  ]);

  const activity: ActivityItem[] = [
    ...quotes.map((q) => ({ kind: "quote" as const, at: q.createdAt, rfqId: q.rfq.id, rfq: q.rfq.title, party: q.supplier.companyName })),
    ...submitted.map((r) => ({ kind: "rfq" as const, at: r.submittedAt!, rfqId: r.id, rfq: r.title })),
    ...messages.map((m) => ({ kind: "message" as const, at: m.createdAt, conversationId: m.conversationId, party: m.conversation.supplier.companyName })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 6);

  return {
    recentRfqs,
    stats: { activeRfqs, quotesToReview, savedCount },
    activity,
  };
}

export async function getSupplierDashboard(supplierId: string) {
  const [profile, pendingInvites, quotedCount, invites, products, documents, quotes, messages] = await Promise.all([
    db.supplierProfile.findUniqueOrThrow({
      where: { id: supplierId },
      select: {
        status: true,
        slug: true,
        description: true,
        yearEstablished: true,
        monthlyCapacity: true,
        facilities: true,
        exportMarkets: true,
        _count: { select: { documents: true, products: { where: { status: "PUBLISHED" } } } },
      },
    }),
    db.rfqInvite.count({ where: { supplierId, status: "PENDING", rfq: { status: { in: [...ACTIVE_RFQ] } } } }),
    db.quotation.count({ where: { supplierId } }),
    db.rfqInvite.findMany({
      where: { supplierId, rfq: { status: { not: "DRAFT" } } },
      orderBy: { createdAt: "desc" },
      take: 5,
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
            buyer: { select: { companyName: true, country: true } },
            quotations: { where: { supplierId }, select: { id: true } },
          },
        },
      },
    }),
    db.product.findMany({
      where: { supplierId },
      orderBy: { updatedAt: "desc" },
      take: 4,
      select: { id: true, name: true, isDemo: true, status: true, moq: true, moqUnit: true, category: { select: { slug: true } }, images: { take: 1, select: { fileId: true } } },
    }),
    db.supplierDocument.findMany({
      where: { supplierId },
      orderBy: { createdAt: "desc" },
      take: 3,
      select: { id: true, name: true, reviewStatus: true, expiryDate: true },
    }),
    db.quotation.findMany({
      where: { supplierId },
      orderBy: { createdAt: "desc" },
      take: 4,
      select: { createdAt: true, rfq: { select: { id: true, title: true } } },
    }),
    db.message.findMany({
      where: { conversation: { supplierId }, sender: { role: "BUYER" } },
      orderBy: { createdAt: "desc" },
      take: 4,
      select: { createdAt: true, conversationId: true, conversation: { select: { buyer: { select: { companyName: true } } } } },
    }),
  ]);

  const missing = missingInformation({
    description: profile.description,
    yearEstablished: profile.yearEstablished,
    monthlyCapacity: profile.monthlyCapacity,
    facilities: profile.facilities,
    exportMarkets: profile.exportMarkets,
    documentCount: profile._count.documents,
    productCount: profile._count.products,
  });
  const TOTAL_CHECKS = 7;

  const activity: ActivityItem[] = [
    ...invites.map((i) => ({ kind: "invite" as const, at: i.createdAt, rfqId: i.rfq.id, rfq: i.rfq.title, party: i.rfq.buyer.companyName })),
    ...quotes.map((q) => ({ kind: "quote" as const, at: q.createdAt, rfqId: q.rfq.id, rfq: q.rfq.title, party: "" })),
    ...messages.map((m) => ({ kind: "message" as const, at: m.createdAt, conversationId: m.conversationId, party: m.conversation.buyer.companyName })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 6);

  return {
    profile: { status: profile.status, slug: profile.slug },
    completion: { percent: Math.round(((TOTAL_CHECKS - missing.length) / TOTAL_CHECKS) * 100), missing },
    stats: { pendingInvites, quotedCount, products: profile._count.products, documents: profile._count.documents },
    invites,
    products,
    documents,
    activity,
  };
}
