"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { requireSupplier } from "@/lib/auth/guards";
import { attributesFor } from "@/lib/catalog/attributes";
import { db } from "@/lib/db";
import { isFile, readUpload, type Upload } from "@/lib/services/uploads";
import { uniqueSlug } from "@/lib/utils/slug";
import { fieldErrors, formValues, type FormState } from "@/lib/validations/form";
import { attributeValue, MAX_PRODUCT_IMAGES, productSchema } from "@/lib/validations/supplier";

/*
 * Product create / update.
 *
 *   session ──▶ supplierId ──▶ product must belong to it (or is new)
 *   form    ──▶ zod rules  ──▶ category-aware attributes ──▶ images (magic-byte checked)
 *
 * Ownership is checked with `where: { id, supplierId }`, so a forged id from
 * another supplier simply matches nothing.
 */
export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireSupplier();
  const supplierId = user.supplierProfile.id;
  const productId = String(formData.get("id") ?? "") || null;

  const existing = productId
    ? await db.product.findFirst({ where: { id: productId, supplierId }, select: { id: true, images: { select: { id: true, fileId: true } } } })
    : null;
  if (productId && !existing) return { ok: false, formError: "notFound" };

  const parsed = productSchema.safeParse(formValues(formData));
  const errors: Record<string, string[]> = parsed.success ? {} : fieldErrors(parsed.error);

  // Only the attributes defined for the chosen category are accepted.
  const category = parsed.success ? parsed.data.category : String(formData.get("category") ?? "");
  const attributes: { key: string; value: string; unit: string | null }[] = [];
  for (const def of attributesFor(category)) {
    const r = attributeValue.safeParse(formData.get(`attr_${def.key}`) ?? "");
    if (!r.success) errors[`attr_${def.key}`] = ["tooLong"];
    else if (r.data) attributes.push({ key: def.key, value: r.data, unit: def.unit ?? null });
  }

  // Images: keep the ones the supplier did not remove, then add new uploads.
  const keepIds = new Set(formData.getAll("keepImage").map(String));
  const kept = (existing?.images ?? []).filter((img) => keepIds.has(img.id));
  const removed = (existing?.images ?? []).filter((img) => !keepIds.has(img.id));
  const newEntries = formData.getAll("images").filter(isFile);
  const uploads: Upload[] = [];
  if (kept.length + newEntries.length > MAX_PRODUCT_IMAGES) {
    errors.images = ["tooManyImages"];
  } else {
    for (const entry of newEntries) {
      const r = await readUpload(entry, "image");
      if (!r.ok) {
        errors.images = [r.error];
        break;
      }
      uploads.push(r.file);
    }
  }

  if (!parsed.success || Object.keys(errors).length) return { ok: false, errors, formError: "fixErrors" };
  const { category: categorySlug, intent, ...data } = parsed.data;

  const cat = await db.category.findUniqueOrThrow({ where: { slug: categorySlug }, select: { id: true } });
  const fields = {
    ...data,
    categoryId: cat.id,
    capacityUnit: data.monthlyCapacity === null ? null : data.capacityUnit,
    priceUnit: data.priceMin === null ? null : data.priceUnit,
    status: intent === "publish" ? ("PUBLISHED" as const) : ("DRAFT" as const),
  };
  const newImages = uploads.map((file, i) => ({
    sortOrder: kept.length + i,
    file: { create: { ownerUserId: user.id, purpose: "PRODUCT_IMAGE" as const, ...file } },
  }));

  const saved = await db.$transaction(async (tx) => {
    let id: string;
    if (existing) {
      id = existing.id;
      // Deleting the StoredFile also deletes its ProductImage row (cascade).
      if (removed.length) await tx.storedFile.deleteMany({ where: { id: { in: removed.map((r) => r.fileId) }, ownerUserId: user.id } });
      await tx.productAttribute.deleteMany({ where: { productId: id } });
      await Promise.all(kept.map((img, i) => tx.productImage.update({ where: { id: img.id }, data: { sortOrder: i } })));
      await tx.product.update({
        where: { id },
        data: { ...fields, attributes: { create: attributes }, images: { create: newImages } },
      });
    } else {
      const slug = await uniqueSlug(data.name, async (s) => !!(await tx.product.findFirst({ where: { supplierId, slug: s }, select: { id: true } })));
      const created = await tx.product.create({
        data: { ...fields, slug, supplierId, attributes: { create: attributes }, images: { create: newImages } },
        select: { id: true },
      });
      id = created.id;
    }
    // A supplier listed in a category should be findable by that category.
    await tx.supplierProfile.update({ where: { id: supplierId }, data: { categories: { connect: { slug: categorySlug } } } });
    return id;
  });

  revalidatePath("/", "layout");
  redirect({ href: `/supplier/products?saved=${saved}`, locale: await getLocale() });
  return { ok: true };
}

/** Publish ↔ draft toggle from the product list. */
export async function setProductStatus(productId: string, publish: boolean) {
  const user = await requireSupplier();
  const { count } = await db.product.updateMany({
    where: { id: productId, supplierId: user.supplierProfile.id },
    data: { status: publish ? "PUBLISHED" : "DRAFT" },
  });
  revalidatePath("/", "layout");
  return { ok: count === 1 };
}

export async function deleteProduct(productId: string) {
  const user = await requireSupplier();
  const product = await db.product.findFirst({
    where: { id: productId, supplierId: user.supplierProfile.id },
    select: { id: true, images: { select: { fileId: true } } },
  });
  if (!product) return { ok: false };
  await db.$transaction([
    db.storedFile.deleteMany({ where: { id: { in: product.images.map((i) => i.fileId) } } }),
    db.product.delete({ where: { id: product.id } }),
  ]);
  revalidatePath("/", "layout");
  return { ok: true };
}
