import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ThreadPage, buyerParty } from "@/components/messages/message-pages";
import { requireBuyer } from "@/lib/auth/guards";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Messages"))("title") };
}

export default async function BuyerThreadPage(props: PageProps<"/[locale]/buyer/messages/[id]">) {
  const user = await requireBuyer();
  const { id } = await props.params;
  return <ThreadPage party={buyerParty(user)} base="/buyer/messages" id={id} />;
}
