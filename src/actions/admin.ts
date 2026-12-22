"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { reviewableWhere } from "@/lib/services/document-review";
import { isExpired } from "@/lib/services/evidence";
import { reviewSchema } from "@/lib/validations/admin";
import { fieldErrors, formValues, type FormState } from "@/lib/validations/form";

/** An admin's decision on one supplier document. The only place that can set a status above "uploaded". */
export async function reviewDocument(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const parsed = reviewSchema.safeParse(formValues(formData));
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const { documentId, decision, note } = parsed.data;

  const doc = await db.supplierDocument.findFirst({ where: { id: documentId, ...reviewableWhere }, select: { expiryDate: true } });
  if (!doc) return { ok: false, formError: "documentUnavailable" };
  if (decision === "VERIFIED" && isExpired(doc.expiryDate)) return { ok: false, formError: "documentExpired" };

  // The visibility check is repeated in the write, in case the supplier just made the document private.
  const { count } = await db.supplierDocument.updateMany({
    where: { id: documentId, ...reviewableWhere },
    data: {
      reviewStatus: decision,
      verificationSource: decision === "VERIFIED" ? note : decision === "REVIEWED" ? "NusaSource document review" : null,
      rejectionReason: decision === "REJECTED" ? note : null,
      reviewedAt: new Date(),
      reviewedById: admin.id,
    },
  });
  if (count !== 1) return { ok: false, formError: "documentUnavailable" };
  revalidatePath("/", "layout");
  return { ok: true };
}
