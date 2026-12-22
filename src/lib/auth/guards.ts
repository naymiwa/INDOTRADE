import "server-only";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { dashboardPathFor } from "@/lib/navigation";
import { getSessionUser } from "./session";

/*
 * Server-side authorization. Every protected page AND every server action
 * calls one of these; the proxy's cookie check is only a fast pre-filter.
 */

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) {
    const locale = await getLocale();
    return redirect({ href: "/login", locale });
  }
  return user;
}

export async function requireBuyer() {
  const user = await requireUser();
  if (user.role !== "BUYER" || !user.buyerProfile) {
    const locale = await getLocale();
    return redirect({ href: dashboardPathFor(user.role), locale });
  }
  return { ...user, buyerProfile: user.buyerProfile };
}

export async function requireSupplier() {
  const user = await requireUser();
  if (user.role !== "SUPPLIER" || !user.supplierProfile) {
    const locale = await getLocale();
    return redirect({ href: dashboardPathFor(user.role), locale });
  }
  return { ...user, supplierProfile: user.supplierProfile };
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    const locale = await getLocale();
    return redirect({ href: dashboardPathFor(user.role), locale });
  }
  return user;
}
