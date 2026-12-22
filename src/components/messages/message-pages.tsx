import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { getConversation, listConversations, type Party } from "@/lib/services/messages";
import { countryName } from "@/lib/catalog/regions";
import { Composer } from "./composer";
import { Bubbles, Inbox, ThreadHeader, counterpart } from "./messages-views";
import { MessagesRefresher } from "./messages-refresher";
import { ScrollToBottom } from "./scroll-bottom";

/* Route bodies shared by /buyer/messages/* and /supplier/messages/*. */

export async function InboxPage({ party, base }: { party: Party; base: string }) {
  return (
    <>
      <Inbox party={party} base={base} conversations={await listConversations(party)} />
      <MessagesRefresher />
    </>
  );
}

export async function ThreadPage({ party, base, id }: { party: Party; base: string; id: string }) {
  // Scoped to the viewer's own conversations; anything else is a 404.
  const conversation = await getConversation(party, id);
  if (!conversation) notFound();
  const [conversations, locale] = await Promise.all([listConversations(party), getLocale()]);
  const who = counterpart(party, conversation, locale);
  return (
    <Inbox party={party} base={base} conversations={conversations} activeId={id}>
      <ThreadHeader
        base={base}
        name={who.name}
        sub={who.sub}
        logoFileId={who.logoFileId}
        rfq={conversation.rfq}
        profileHref={party.role === "BUYER" ? `/suppliers/${conversation.supplier.slug}` : undefined}
      />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <Bubbles messages={conversation.messages} me={party.userId} />
        <ScrollToBottom
          count={conversation.messages.length}
          conversationId={conversation.id}
          hasUnread={conversation.messages.some((m) => m.senderId !== party.userId && !m.readAt)}
        />
        <MessagesRefresher />
      </div>
      <Composer mode="reply" conversationId={conversation.id} />
    </Inbox>
  );
}

/** Compose the first message to a supplier (buyer) or to an RFQ's buyer (supplier). */
export async function NewThreadPage({ party, base, supplierSlug, rfqId }: { party: Party; base: string; supplierSlug?: string; rfqId?: string }) {
  const [t, locale] = await Promise.all([getTranslations("Messages"), getLocale()]);
  let header: { name: string; sub: string; logoFileId: string | null; profileHref?: string };
  let target: { buyerId: string; supplierId: string };
  let rfq: { id: string; title: string } | null = null;

  if (party.role === "BUYER") {
    const supplier = supplierSlug
      ? await db.supplierProfile.findFirst({ where: { slug: supplierSlug, status: "PUBLISHED" }, select: { id: true, slug: true, companyName: true, province: true, logoFileId: true } })
      : null;
    if (!supplier) notFound();
    if (rfqId) {
      rfq = await db.rfq.findFirst({ where: { id: rfqId, buyerId: party.buyerId, invites: { some: { supplierId: supplier.id } } }, select: { id: true, title: true } });
      if (!rfq) notFound();
    }
    header = { name: supplier.companyName, sub: supplier.province, logoFileId: supplier.logoFileId, profileHref: `/suppliers/${supplier.slug}` };
    target = { buyerId: party.buyerId, supplierId: supplier.id };
  } else {
    const found = rfqId
      ? await db.rfq.findFirst({
          where: { id: rfqId, status: { not: "DRAFT" }, invites: { some: { supplierId: party.supplierId } } },
          select: { id: true, title: true, buyerId: true, buyer: { select: { companyName: true, fullName: true, country: true } } },
        })
      : null;
    if (!found) notFound();
    rfq = { id: found.id, title: found.title };
    header = { name: found.buyer.companyName, sub: `${found.buyer.fullName} · ${countryName(found.buyer.country, locale)}`, logoFileId: null };
    target = { buyerId: found.buyerId, supplierId: party.supplierId };
  }

  // Continue an existing thread instead of starting a second one.
  const existing = await db.conversation.findFirst({ where: { ...target, rfqId: rfq?.id ?? null }, select: { id: true } });
  if (existing) redirect({ href: `${base}/${existing.id}`, locale });

  return (
    <Inbox party={party} base={base} conversations={await listConversations(party)}>
      <ThreadHeader base={base} rfq={rfq} {...header} />
      <div className="grid flex-1 place-items-center p-8 text-center">
        <p className="max-w-sm text-sm text-muted">{t("newIntro", { name: header.name })}</p>
      </div>
      <Composer mode="start" supplierId={party.role === "BUYER" ? target.supplierId : undefined} rfqId={rfq?.id} placeholder={t("firstPlaceholder")} />
    </Inbox>
  );
}

export function buyerParty(user: { id: string; buyerProfile: { id: string } }): Party {
  return { role: "BUYER", userId: user.id, buyerId: user.buyerProfile.id };
}
export function supplierParty(user: { id: string; supplierProfile: { id: string } }): Party {
  return { role: "SUPPLIER", userId: user.id, supplierId: user.supplierProfile.id };
}
