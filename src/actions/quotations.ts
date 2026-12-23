"use server";

import { revalidatePath } from "next/cache";
import { requireSupplier } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { createNotifications } from "@/lib/services/notifications";
import { fieldErrors, formValues, type FormState } from "@/lib/validations/form";
import { ACTIVE_RFQ_STATUSES, quotationSchema } from "@/lib/validations/rfq";

/*
 * Supplier side. Every action first loads the invite for (rfq, this supplier):
 * no invite → no access, whatever rfqId was posted.
 */
async function openInvite(supplierId: string, rfqId: string) {
  return db.rfqInvite.findFirst({
    where: { rfqId, supplierId, rfq: { status: { in: [...ACTIVE_RFQ_STATUSES] } } },
    select: { id: true, status: true, rfq: { select: { status: true } } },
  });
}

export async function declineInvite(rfqId: string) {
  const user = await requireSupplier();
  const supplierId = user.supplierProfile.id;
  const invite = await openInvite(supplierId, rfqId);
  if (!invite || invite.status !== "PENDING") return { ok: false };
  await db.rfqInvite.update({ where: { id: invite.id }, data: { status: "DECLINED", respondedAt: new Date() } });
  // Let the buyer know this supplier stepped out of the RFQ.
  const [rfq, supplier] = await Promise.all([
    db.rfq.findUnique({ where: { id: rfqId }, select: { title: true, buyer: { select: { user: { select: { id: true } } } } } }),
    db.supplierProfile.findUnique({ where: { id: supplierId }, select: { companyName: true } }),
  ]);
  if (rfq) {
    await createNotifications({
      recipientIds: [rfq.buyer.user.id],
      kind: "invite_declined",
      actorName: supplier?.companyName ?? "",
      title: rfq.title,
      href: `/buyer/rfqs/${rfqId}`,
    });
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function submitQuotation(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireSupplier();
  const supplierId = user.supplierProfile.id;
  const rfqId = String(formData.get("rfqId") ?? "");
  const invite = await openInvite(supplierId, rfqId);
  if (!invite || invite.status === "DECLINED") return { ok: false, formError: "rfqClosed" };

  const existing = await db.quotation.findUnique({ where: { rfqId_supplierId: { rfqId, supplierId } }, select: { status: true } });
  if (existing && !["SUBMITTED", "SHORTLISTED", "WITHDRAWN"].includes(existing.status)) return { ok: false, formError: "quoteLocked" };

  const parsed = quotationSchema.safeParse(formValues(formData));
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), formError: "fixErrors" };
  const data = parsed.data;

  await db.$transaction([
    db.quotation.upsert({
      where: { rfqId_supplierId: { rfqId, supplierId } },
      // An edited quote goes back to "submitted" so the buyer re-reads it.
      update: { ...data, status: "SUBMITTED" },
      create: { ...data, rfqId, supplierId },
    }),
    // Quoting implies accepting the invitation.
    db.rfqInvite.update({ where: { id: invite.id }, data: { status: "ACCEPTED", respondedAt: new Date() } }),
    db.rfq.updateMany({ where: { id: rfqId, status: "OPEN" }, data: { status: "RESPONSES_RECEIVED" } }),
  ]);
  // Tell the buyer a quotation landed on their RFQ.
  const [rfq, supplier] = await Promise.all([
    db.rfq.findUnique({ where: { id: rfqId }, select: { title: true, buyer: { select: { user: { select: { id: true } } } } } }),
    db.supplierProfile.findUnique({ where: { id: supplierId }, select: { companyName: true } }),
  ]);
  if (rfq) {
    await createNotifications({
      recipientIds: [rfq.buyer.user.id],
      kind: "quote_received",
      actorName: supplier?.companyName ?? "",
      title: rfq.title,
      href: `/buyer/rfqs/${rfqId}`,
    });
  }
  revalidatePath("/", "layout");
  return { ok: true, message: existing ? "updated" : "submitted" };
}

export async function withdrawQuotation(rfqId: string) {
  const user = await requireSupplier();
  const { count } = await db.quotation.updateMany({
    where: { rfqId, supplierId: user.supplierProfile.id, status: { in: ["SUBMITTED", "SHORTLISTED"] }, rfq: { status: { in: [...ACTIVE_RFQ_STATUSES] } } },
    data: { status: "WITHDRAWN" },
  });
  revalidatePath("/", "layout");
  return { ok: count === 1 };
}
