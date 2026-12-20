"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { requireBuyer } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { fieldErrors, formValues, type FormState } from "@/lib/validations/form";
import { ACTIVE_RFQ_STATUSES, rfqSchema } from "@/lib/validations/rfq";

/*
 * Buyer side of the RFQ workflow.
 *
 *   DRAFT ──submit──▶ OPEN ──first quote──▶ RESPONSES_RECEIVED ──shortlist──▶ UNDER_REVIEW
 *     │                 └──────────────── close ───────────────┐        └──accept──▶ ACCEPTED
 *     └── delete                                               ▼
 *                                                            CLOSED
 *
 * Submitting creates one RfqInvite per supplier. That row IS the permission:
 * suppliers can only ever read RFQs they hold an invite for.
 */
export async function saveRfq(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireBuyer();
  const buyerId = user.buyerProfile.id;
  const rfqId = String(formData.get("id") ?? "") || null;

  if (rfqId) {
    const draft = await db.rfq.findFirst({ where: { id: rfqId, buyerId, status: "DRAFT" }, select: { id: true } });
    if (!draft) return { ok: false, formError: "notFound" };
  }

  const parsed = rfqSchema.safeParse({
    ...formValues(formData),
    requiredCertifications: formData.getAll("requiredCertifications"),
    supplierIds: formData.getAll("supplierIds").map(String),
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), formError: "fixErrors" };
  const { category, supplierIds, intent, visibility, ...data } = parsed.data;
  const submit = intent === "submit";

  const cat = await db.category.findUniqueOrThrow({ where: { slug: category }, select: { id: true } });

  // Who receives the RFQ — only published suppliers, whatever ids were posted.
  const invitees =
    visibility === "INVITED"
      ? await db.supplierProfile.findMany({ where: { id: { in: supplierIds }, status: "PUBLISHED" }, select: { id: true } })
      : submit
        ? await db.supplierProfile.findMany({ where: { status: "PUBLISHED", categories: { some: { id: cat.id } } }, select: { id: true } })
        : [];
  if (submit && visibility === "INVITED" && invitees.length === 0) {
    return { ok: false, errors: { supplierIds: ["pickSupplier"] }, formError: "fixErrors" };
  }
  if (submit && invitees.length === 0) return { ok: false, formError: "noSuppliersInCategory" };

  const fields = {
    ...data,
    categoryId: cat.id,
    visibility,
    ...(submit ? { status: "OPEN" as const, submittedAt: new Date() } : {}),
  };

  const id = await db.$transaction(async (tx) => {
    const rfq = rfqId
      ? await tx.rfq.update({ where: { id: rfqId }, data: fields, select: { id: true } })
      : await tx.rfq.create({ data: { ...fields, buyerId }, select: { id: true } });
    // While a draft, the invite list is replaced wholesale; drafts are never visible to suppliers.
    await tx.rfqInvite.deleteMany({ where: { rfqId: rfq.id } });
    if (invitees.length) {
      await tx.rfqInvite.createMany({ data: invitees.map((s) => ({ rfqId: rfq.id, supplierId: s.id })), skipDuplicates: true });
    }
    return rfq.id;
  });

  revalidatePath("/", "layout");
  redirect({ href: `/buyer/rfqs/${id}?notice=${submit ? "submitted" : "draft"}`, locale: await getLocale() });
  return { ok: true };
}

export async function deleteDraftRfq(rfqId: string) {
  const user = await requireBuyer();
  const { count } = await db.rfq.deleteMany({ where: { id: rfqId, buyerId: user.buyerProfile.id, status: "DRAFT" } });
  revalidatePath("/", "layout");
  return { ok: count === 1 };
}

export async function closeRfq(rfqId: string) {
  const user = await requireBuyer();
  const { count } = await db.rfq.updateMany({
    where: { id: rfqId, buyerId: user.buyerProfile.id, status: { in: [...ACTIVE_RFQ_STATUSES] } },
    data: { status: "CLOSED" },
  });
  revalidatePath("/", "layout");
  return { ok: count === 1 };
}

/**
 * Buyer decision on one quotation. Accepting is final: the RFQ becomes
 * ACCEPTED and every other open quotation on it is declined.
 */
export async function decideQuotation(quotationId: string, decision: "shortlist" | "accept" | "decline") {
  const user = await requireBuyer();
  const q = await db.quotation.findFirst({
    where: {
      id: quotationId,
      status: { in: ["SUBMITTED", "SHORTLISTED"] },
      rfq: { buyerId: user.buyerProfile.id, status: { in: [...ACTIVE_RFQ_STATUSES] } },
    },
    select: { id: true, rfqId: true },
  });
  if (!q) return { ok: false };

  if (decision === "accept") {
    await db.$transaction([
      db.quotation.update({ where: { id: q.id }, data: { status: "ACCEPTED" } }),
      db.quotation.updateMany({ where: { rfqId: q.rfqId, id: { not: q.id }, status: { in: ["SUBMITTED", "SHORTLISTED"] } }, data: { status: "DECLINED" } }),
      db.rfq.update({ where: { id: q.rfqId }, data: { status: "ACCEPTED" } }),
    ]);
  } else if (decision === "shortlist") {
    await db.$transaction([
      db.quotation.update({ where: { id: q.id }, data: { status: "SHORTLISTED" } }),
      db.rfq.update({ where: { id: q.rfqId }, data: { status: "UNDER_REVIEW" } }),
    ]);
  } else {
    await db.quotation.update({ where: { id: q.id }, data: { status: "DECLINED" } });
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
