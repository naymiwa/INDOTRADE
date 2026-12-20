"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { requireUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { markRead, ownConversation, type Party } from "@/lib/services/messages";
import { fieldErrors, type FormState } from "@/lib/validations/form";
import { messageSchema } from "@/lib/validations/rfq";

async function currentParty(): Promise<Party | null> {
  const user = await requireUser();
  if (user.role === "BUYER" && user.buyerProfile) return { role: "BUYER", userId: user.id, buyerId: user.buyerProfile.id };
  if (user.role === "SUPPLIER" && user.supplierProfile) return { role: "SUPPLIER", userId: user.id, supplierId: user.supplierProfile.id };
  return null;
}

/** Reply in an existing conversation the sender belongs to. */
export async function sendMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const party = await currentParty();
  if (!party) return { ok: false, formError: "notFound" };
  const conversationId = String(formData.get("conversationId") ?? "");
  const conversation = await db.conversation.findFirst({ where: { id: conversationId, ...ownConversation(party) }, select: { id: true } });
  if (!conversation) return { ok: false, formError: "notFound" };

  const parsed = messageSchema.safeParse({ content: formData.get("content") ?? "" });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };

  await db.$transaction([
    db.message.create({ data: { conversationId, senderId: party.userId, content: parsed.data.content } }),
    db.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } }),
  ]);
  revalidatePath("/", "layout");
  return { ok: true, message: String(Date.now()) };
}

/*
 * First message of a new conversation. Who may start one:
 *   buyer    → any published supplier (optionally about one of the buyer's RFQs that the supplier was invited to)
 *   supplier → only the buyer of an RFQ the supplier was invited to
 * The conversation is created together with its first message, so there are no empty threads.
 */
export async function startConversation(_prev: FormState, formData: FormData): Promise<FormState> {
  const party = await currentParty();
  if (!party) return { ok: false, formError: "notFound" };
  const parsed = messageSchema.safeParse({ content: formData.get("content") ?? "" });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const rfqId = String(formData.get("rfqId") ?? "") || null;

  let buyerId: string;
  let supplierId: string;
  if (party.role === "BUYER") {
    const supplier = await db.supplierProfile.findFirst({ where: { id: String(formData.get("supplierId") ?? ""), status: "PUBLISHED" }, select: { id: true } });
    if (!supplier) return { ok: false, formError: "notFound" };
    if (rfqId) {
      const invited = await db.rfqInvite.findFirst({ where: { rfqId, supplierId: supplier.id, rfq: { buyerId: party.buyerId } }, select: { id: true } });
      if (!invited) return { ok: false, formError: "notFound" };
    }
    buyerId = party.buyerId;
    supplierId = supplier.id;
  } else {
    if (!rfqId) return { ok: false, formError: "notFound" };
    const invite = await db.rfqInvite.findFirst({
      where: { rfqId, supplierId: party.supplierId, rfq: { status: { not: "DRAFT" } } },
      select: { rfq: { select: { buyerId: true } } },
    });
    if (!invite) return { ok: false, formError: "notFound" };
    buyerId = invite.rfq.buyerId;
    supplierId = party.supplierId;
  }

  const existing = await db.conversation.findFirst({ where: { buyerId, supplierId, rfqId }, select: { id: true } });
  const conversationId = existing
    ? existing.id
    : (await db.conversation.create({ data: { buyerId, supplierId, rfqId }, select: { id: true } })).id;
  await db.$transaction([
    db.message.create({ data: { conversationId, senderId: party.userId, content: parsed.data.content } }),
    db.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } }),
  ]);

  revalidatePath("/", "layout");
  const base = party.role === "BUYER" ? "/buyer/messages" : "/supplier/messages";
  redirect({ href: `${base}/${conversationId}`, locale: await getLocale() });
  return { ok: true };
}

/** Called when a thread is on screen; refreshes the unread badges. */
export async function markThreadRead(conversationId: string) {
  const party = await currentParty();
  if (!party) return;
  await markRead(party, conversationId);
  revalidatePath("/", "layout");
}
