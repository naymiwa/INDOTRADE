import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ThreadPage, supplierParty } from "@/components/messages/message-pages";
import { requireSupplier } from "@/lib/auth/guards";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Messages"))("title") };
}

export default async function SupplierThreadPage(props: PageProps<"/[locale]/supplier/messages/[id]">) {
  const user = await requireSupplier();
  const { id } = await props.params;
  return <ThreadPage party={supplierParty(user)} base="/supplier/messages" id={id} />;
}
