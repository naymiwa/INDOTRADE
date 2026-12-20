import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { NewThreadPage, supplierParty } from "@/components/messages/message-pages";
import { requireSupplier } from "@/lib/auth/guards";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Messages"))("newTitle") };
}

export default async function SupplierNewMessagePage(props: PageProps<"/[locale]/supplier/messages/new">) {
  const user = await requireSupplier();
  const sp = await props.searchParams;
  const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
  return <NewThreadPage party={supplierParty(user)} base="/supplier/messages" supplierSlug={str(sp.supplier)} rfqId={str(sp.rfq)} />;
}
