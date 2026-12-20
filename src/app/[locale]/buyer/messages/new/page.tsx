import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { NewThreadPage, buyerParty } from "@/components/messages/message-pages";
import { requireBuyer } from "@/lib/auth/guards";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Messages"))("newTitle") };
}

export default async function BuyerNewMessagePage(props: PageProps<"/[locale]/buyer/messages/new">) {
  const user = await requireBuyer();
  const sp = await props.searchParams;
  const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
  return <NewThreadPage party={buyerParty(user)} base="/buyer/messages" supplierSlug={str(sp.supplier)} rfqId={str(sp.rfq)} />;
}
