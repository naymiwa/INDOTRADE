import "server-only";
import { db } from "@/lib/db";
import { createNotifications } from "@/lib/services/notifications";
import type { RfqInput } from "@/lib/validations/rfq";

export type RfqWriteResult = { ok: true; id: string; submitted: boolean } | { ok: false; formError: string; errors?: Record<string, string[]> };

/**
 * The one place an RFQ is written, shared by the manual form and the Sourcing
 * Agent's approval. Ownership is checked here, invitees are always re-read from
 * the database (only published suppliers), and an agent run can be linked once.
 */
export async function writeRfq({ buyerId, rfqId, input, agentRunId }: { buyerId: string; rfqId: string | null; input: RfqInput; agentRunId?: string | null }): Promise<RfqWriteResult> {
  if (rfqId) {
    const draft = await db.rfq.findFirst({ where: { id: rfqId, buyerId, status: "DRAFT" }, select: { id: true } });
    if (!draft) return { ok: false, formError: "notFound" };
  }
  const run = agentRunId ? await db.agentRun.findFirst({ where: { id: agentRunId, buyerId, approvedRfqId: null }, select: { id: true } }) : null;

  const { category, supplierIds, intent, visibility, ...data } = input;
  const submit = intent === "submit";
  const cat = await db.category.findUniqueOrThrow({ where: { slug: category }, select: { id: true } });

  // Who receives the RFQ — only published suppliers, whatever ids were posted.
  const invitees =
    visibility === "INVITED"
      ? await db.supplierProfile.findMany({ where: { id: { in: supplierIds }, status: "PUBLISHED" }, select: { id: true } })
      : submit
        ? await db.supplierProfile.findMany({ where: { status: "PUBLISHED", categories: { some: { id: cat.id } } }, select: { id: true } })
        : [];
  if (submit && visibility === "INVITED" && invitees.length === 0) return { ok: false, errors: { supplierIds: ["pickSupplier"] }, formError: "fixErrors" };
  if (submit && invitees.length === 0) return { ok: false, formError: "noSuppliersInCategory" };

  const fields = {
    ...data,
    categoryId: cat.id,
    visibility,
    ...(run ? { origin: "AGENT" as const } : {}),
    ...(submit ? { status: "OPEN" as const, submittedAt: new Date() } : {}),
  };

  const id = await db.$transaction(async (tx) => {
    const rfq = rfqId
      ? await tx.rfq.update({ where: { id: rfqId }, data: fields, select: { id: true } })
      : await tx.rfq.create({ data: { ...fields, buyerId }, select: { id: true } });
    // While a draft, the invite list is replaced wholesale; drafts are never visible to suppliers.
    await tx.rfqInvite.deleteMany({ where: { rfqId: rfq.id } });
    if (invitees.length) await tx.rfqInvite.createMany({ data: invitees.map((s) => ({ rfqId: rfq.id, supplierId: s.id })), skipDuplicates: true });
    if (run) await tx.agentRun.update({ where: { id: run.id }, data: { approvedRfqId: rfq.id } });
    return rfq.id;
  });

  // Submitted RFQs notify every invited supplier (new invites only — re-read
  // so a resubmitted draft that changed its invite list still matches reality).
  if (submit && invitees.length) {
    const [buyer, suppliers] = await Promise.all([
      db.buyerProfile.findUnique({ where: { id: buyerId }, select: { companyName: true } }),
      db.supplierProfile.findMany({
        where: { id: { in: invitees.map((s) => s.id) }, rfqInvites: { some: { rfqId: id } } },
        select: { user: { select: { id: true } } },
      }),
    ]);
    await createNotifications({
      recipientIds: suppliers.map((s) => s.user.id),
      kind: "invite_received",
      actorName: buyer?.companyName ?? "",
      title: input.title,
      href: `/supplier/rfqs/${id}`,
    });
  }
  return { ok: true, id, submitted: submit };
}
