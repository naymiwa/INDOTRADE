import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { InboxPage, buyerParty } from "@/components/messages/message-pages";
import { requireBuyer } from "@/lib/auth/guards";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Messages"))("title") };
}

export default async function BuyerMessagesPage() {
  const user = await requireBuyer();
  return <InboxPage party={buyerParty(user)} base="/buyer/messages" />;
}
