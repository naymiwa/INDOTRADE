import type { locales } from "@/i18n/routing";
import type messages from "@/messages/en.json";

// Makes every t("key") call type-checked against the English dictionary.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof locales)[number];
    Messages: typeof messages;
  }
}
