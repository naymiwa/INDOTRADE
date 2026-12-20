"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { setLocaleCookie } from "@/lib/i18n/locale-cookie";
import { requireBuyer } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { fieldErrors, formValues, type FormState } from "@/lib/validations/form";
import { buyerProfileSchema } from "@/lib/validations/profile";

/**
 * Updates the signed-in buyer's own profile. The profile id comes from the
 * session — never from the form — so a buyer can only ever edit themselves.
 */
export async function updateBuyerProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireBuyer();
  const values = formValues(formData);
  const parsed = buyerProfileSchema.safeParse(values);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), formError: "fixErrors", values };

  const { preferredLanguage, ...profile } = parsed.data;
  await db.user.update({
    where: { id: user.id },
    data: { preferredLanguage, buyerProfile: { update: profile } },
  });
  revalidatePath("/[locale]/buyer", "layout");
  // A new interface language takes effect immediately, even before JS has loaded.
  if (preferredLanguage !== (await getLocale())) {
    await setLocaleCookie(preferredLanguage);
    redirect({ href: "/buyer/profile", locale: preferredLanguage });
  }
  return { ok: true, message: "saved", values };
}
