import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { InboxPage, supplierParty } from "@/components/messages/message-pages";
import { requireSupplier } from "@/lib/auth/guards";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Messages"))("title") };
}

export default async function SupplierMessagesPage() {
  const user = await requireSupplier();
  return <InboxPage party={supplierParty(user)} base="/supplier/messages" />;
}
