"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { requireBuyer } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { writeRfq } from "@/lib/services/rfq-write";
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
  const parsed = rfqSchema.safeParse({
    ...formValues(formData),
    requiredCertifications: formData.getAll("requiredCertifications"),
    supplierIds: formData.getAll("supplierIds").map(String),
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), formError: "fixErrors" };

  const result = await writeRfq({
    buyerId: user.buyerProfile.id,
    rfqId: String(formData.get("id") ?? "") || null,
    input: parsed.data,
    agentRunId: String(formData.get("agentRunId") ?? "") || null,
  });
  if (!result.ok) return { ok: false, errors: result.errors, formError: result.formError };

  revalidatePath("/", "layout");
  redirect({ href: `/buyer/rfqs/${result.id}?notice=${result.submitted ? "submitted" : "draft"}`, locale: await getLocale() });
  return { ok: true };
}

export async function deleteDraftRfq(rfqId: string) {
  const user = await requireBuyer();
  const { count } = await db.rfq.deleteMany({ where: { id: rfqId, buyerId: user.buyerProfile.id, status: "DRAFT" } });
  // An agent proposal whose draft was thrown away can be approved again.
  if (count) await db.agentRun.updateMany({ where: { approvedRfqId: rfqId, buyerId: user.buyerProfile.id }, data: { approvedRfqId: null } });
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
