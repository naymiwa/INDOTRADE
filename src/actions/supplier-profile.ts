"use server";

import { revalidatePath } from "next/cache";
import { requireSupplier } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { readUpload } from "@/lib/services/uploads";
import { fieldErrors, formValues, type FormState } from "@/lib/validations/form";
import { publishBlockers, supplierProfileSchema } from "@/lib/validations/supplier";

/*
 * The supplier edits only their own profile: the profile id always comes
 * from the session, never from the submitted form.
 */

export async function updateSupplierProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireSupplier();
  const supplierId = user.supplierProfile.id;
  const parsed = supplierProfileSchema.safeParse({
    ...formValues(formData),
    categories: formData.getAll("categories"),
    declaredCertifications: formData.getAll("declaredCertifications"),
    exportMarkets: formData.getAll("exportMarkets"),
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), formError: "fixErrors" };
  const { categories, ...data } = parsed.data;

  // A published profile must keep what buyers need to evaluate it.
  const current = await db.supplierProfile.findUniqueOrThrow({ where: { id: supplierId }, select: { status: true, logoFileId: true } });
  if (current.status === "PUBLISHED") {
    const blockers = publishBlockers({ description: data.description, categoryCount: categories.length });
    if (blockers.length) {
      return {
        ok: false,
        formError: "keepPublishable",
        errors: Object.fromEntries(blockers.map((b) => [b, [b === "description" ? "descriptionShort" : "pickOne"]])),
      };
    }
  }

  // Optional logo: a new file replaces the old one; "removeLogo" clears it.
  const logoEntry = formData.get("logo");
  const wantsNewLogo = typeof logoEntry === "object" && logoEntry !== null && logoEntry.size > 0;
  let logoData: Awaited<ReturnType<typeof readUpload>> | null = null;
  if (wantsNewLogo) {
    logoData = await readUpload(logoEntry, "image");
    if (!logoData.ok) return { ok: false, errors: { logo: [logoData.error] }, formError: "fixErrors" };
  }
  const removeLogo = formData.get("removeLogo") === "1";

  await db.$transaction(async (tx) => {
    let logoFileId: string | null | undefined;
    if (logoData?.ok) {
      const file = await tx.storedFile.create({ data: { ownerUserId: user.id, purpose: "LOGO", ...logoData.file }, select: { id: true } });
      logoFileId = file.id;
    } else if (removeLogo) {
      logoFileId = null;
    }
    await tx.supplierProfile.update({
      where: { id: supplierId },
      data: {
        ...data,
        capacityUnit: data.monthlyCapacity === null ? null : data.capacityUnit,
        categories: { set: categories.map((slug) => ({ slug })) },
        ...(logoFileId !== undefined ? { logoFileId } : {}),
      },
    });
    // Replaced or removed logos are deleted, not orphaned.
    if (logoFileId !== undefined && current.logoFileId) await tx.storedFile.delete({ where: { id: current.logoFileId } });
  });

  revalidatePath("/", "layout");
  return { ok: true, message: "saved" };
}

/** Publish or unpublish the signed-in supplier's profile. */
export async function setProfilePublication(publish: boolean): Promise<FormState> {
  const user = await requireSupplier();
  const supplierId = user.supplierProfile.id;
  if (publish) {
    const p = await db.supplierProfile.findUniqueOrThrow({
      where: { id: supplierId },
      select: { description: true, _count: { select: { categories: true } } },
    });
    const missing = publishBlockers({ description: p.description, categoryCount: p._count.categories });
    if (missing.length) return { ok: false, formError: "publishBlocked", errors: { missing } };
  }
  await db.supplierProfile.update({ where: { id: supplierId }, data: { status: publish ? "PUBLISHED" : "DRAFT" } });
  revalidatePath("/", "layout");
  return { ok: true, message: publish ? "published" : "unpublished" };
}
