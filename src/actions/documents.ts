"use server";

import { revalidatePath } from "next/cache";
import { requireSupplier } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { readUpload } from "@/lib/services/uploads";
import { fieldErrors, formValues, type FormState } from "@/lib/validations/form";
import { documentSchema, visibilitySchema } from "@/lib/validations/supplier";

/*
 * Supplier documents are EVIDENCE, not proof. A supplier can only ever create
 * a document in the "uploaded" state; "reviewed" and "verified" are reserved
 * for a platform reviewer (not part of this MVP), so nothing here accepts a
 * review status from the form.
 */
export async function uploadDocument(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireSupplier();
  const parsed = documentSchema.safeParse(formValues(formData));
  const errors: Record<string, string[]> = parsed.success ? {} : fieldErrors(parsed.error);
  const upload = await readUpload(formData.get("file"), "document");
  if (!upload.ok) errors.file = [upload.error];
  if (!parsed.success || !upload.ok || Object.keys(errors).length) return { ok: false, errors, formError: "fixErrors" };

  await db.supplierDocument.create({
    data: {
      ...parsed.data,
      supplier: { connect: { id: user.supplierProfile.id } },
      reviewStatus: "UPLOADED",
      file: { create: { ownerUserId: user.id, purpose: "DOCUMENT" as const, ...upload.file } },
    },
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "uploaded" };
}

export async function setDocumentVisibility(documentId: string, visibility: string) {
  const user = await requireSupplier();
  const v = visibilitySchema.safeParse(visibility);
  if (!v.success) return { ok: false };
  const { count } = await db.supplierDocument.updateMany({
    where: { id: documentId, supplierId: user.supplierProfile.id },
    data: { visibility: v.data },
  });
  revalidatePath("/", "layout");
  return { ok: count === 1 };
}

export async function deleteDocument(documentId: string) {
  const user = await requireSupplier();
  const doc = await db.supplierDocument.findFirst({
    where: { id: documentId, supplierId: user.supplierProfile.id },
    select: { fileId: true },
  });
  if (!doc) return { ok: false };
  // The document row cascades from its file.
  await db.storedFile.delete({ where: { id: doc.fileId } });
  revalidatePath("/", "layout");
  return { ok: true };
}
