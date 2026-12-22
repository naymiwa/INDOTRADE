/**
 * Namespaces that client components read with useTranslations(). Only these are sent to the browser;
 * server components read the full catalogue on the server. Add a namespace here when a client
 * component starts using it (pnpm i18n:check fails if one is missing).
 */
export const CLIENT_NAMESPACES = [
  "AppNav", "Agent", "Attributes", "Auth", "Availability", "BuyerBusinessType", "BuyerProfile", "Certification", "Common", "Discovery", "DocType", "Errors", "Footer", "Language",
  "Messages", "Nav", "ProductForm", "Products", "RfqDetail", "RfqForm", "SupplierDocuments",
  "SupplierBusinessType", "SupplierEdit", "SupplierProducts", "SupplierProfile", "SupplierRfq", "Units", "Validation",
] as const;

type Messages = Record<string, unknown>;

export function pickClientMessages(all: Messages): Messages {
  return Object.fromEntries(CLIENT_NAMESPACES.filter((ns) => ns in all).map((ns) => [ns, all[ns]]));
}
