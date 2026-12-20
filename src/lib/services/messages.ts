import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

/*
 * A conversation belongs to exactly one buyer and one supplier. Each side
 * only ever queries with its own profile id, so a forged conversation id
 * from someone else resolves to "not found".
 */
export type Party = { role: "BUYER"; userId: string; buyerId: string } | { role: "SUPPLIER"; userId: string; supplierId: string };

export const ownConversation = (p: Party): Prisma.ConversationWhereInput =>
  p.role === "BUYER" ? { buyerId: p.buyerId } : { supplierId: p.supplierId };

export async function listConversations(p: Party) {
  const rows = await db.conversation.findMany({
    where: ownConversation(p),
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      updatedAt: true,
      rfq: { select: { id: true, title: true } },
      buyer: { select: { companyName: true, fullName: true, country: true } },
      supplier: { select: { companyName: true, slug: true, logoFileId: true, province: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1, select: { content: true, createdAt: true, senderId: true } },
      _count: { select: { messages: { where: { readAt: null, senderId: { not: p.userId } } } } },
    },
  });
  return rows.map((c) => ({ ...c, last: c.messages[0] ?? null, unread: c._count.messages }));
}

export async function getConversation(p: Party, id: string) {
  return db.conversation.findFirst({
    where: { id, ...ownConversation(p) },
    select: {
      id: true,
      rfq: { select: { id: true, title: true } },
      buyer: { select: { companyName: true, fullName: true, country: true } },
      supplier: { select: { companyName: true, slug: true, logoFileId: true, province: true } },
      messages: { orderBy: { createdAt: "asc" }, select: { id: true, content: true, createdAt: true, senderId: true, readAt: true } },
    },
  });
}

/** Marks the other side's messages as read when the thread is opened. */
export async function markRead(p: Party, conversationId: string) {
  await db.message.updateMany({
    where: { conversationId, conversation: ownConversation(p), senderId: { not: p.userId }, readAt: null },
    data: { readAt: new Date() },
  });
}

export async function unreadCount(p: Party) {
  return db.message.count({ where: { conversation: ownConversation(p), senderId: { not: p.userId }, readAt: null } });
}
