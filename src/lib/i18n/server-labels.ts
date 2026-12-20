import "server-only";
import { getTranslations } from "next-intl/server";

type Namespace = "Units" | "Certification" | "BuyerBusinessType" | "SupplierBusinessType" | "Attributes" | "DocType" | "Availability";

/** Async variant of useLabel for async server components. */
export async function getLabel(namespace: Namespace) {
  const t = await getTranslations(namespace);
  return (key: string | null | undefined) => (!key ? "" : t.has(key as never) ? t(key as never) : key);
}
