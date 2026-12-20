// Works in both server and client components (synchronous next-intl hook).
import { useTranslations } from "next-intl";

/**
 * Translate stored option keys (units, certifications, business types…).
 * Unknown keys fall back to the raw value, so user-entered text still shows.
 */
type Namespace = "Units" | "Certification" | "BuyerBusinessType" | "SupplierBusinessType" | "Attributes" | "DocType" | "Availability";

export function useLabel(namespace: Namespace) {
  const t = useTranslations(namespace);
  return (key: string | null | undefined) => {
    if (!key) return "";
    // Dynamic keys cannot be typed statically; `has` keeps this safe at runtime.
    return t.has(key as never) ? t(key as never) : key;
  };
}
