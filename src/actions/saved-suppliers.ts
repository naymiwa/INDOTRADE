"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";

const input = z.object({ supplierId: z.string().min(1).max(40) });

/** Buyers only. Returns the new state so the button can update without a reload. */
export async function toggleSavedSupplier(raw: { supplierId: string }) {
  const parsed = input.safeParse(raw);
  if (!parsed.success) return { ok: false as const, error: "invalid" };

  const user = await getSessionUser();
  if (!user?.buyerProfile) return { ok: false as const, error: "unauthorized" };

  const supplier = await db.supplierProfile.findFirst({
    where: { id: parsed.data.supplierId, status: "PUBLISHED" },
    select: { id: true, slug: true },
  });
  if (!supplier) return { ok: false as const, error: "not_found" };

  const key = { buyerId_supplierId: { buyerId: user.buyerProfile.id, supplierId: supplier.id } };
  const existing = await db.savedSupplier.findUnique({ where: key, select: { id: true } });
  if (existing) {
    await db.savedSupplier.delete({ where: key });
  } else {
    await db.savedSupplier.create({ data: { buyerId: user.buyerProfile.id, supplierId: supplier.id } });
  }
  revalidatePath("/[locale]/buyer", "layout");
  return { ok: true as const, saved: !existing };
}
