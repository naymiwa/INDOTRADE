"use client";

import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { toast } from "sonner";
import { deleteProduct, setProductStatus } from "@/actions/products";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ConfirmButton } from "./confirm-button";

export function ProductActions({ id, name, published }: { id: string; name: string; published: boolean }) {
  const t = useTranslations("SupplierProducts");
  const tc = useTranslations("Common");
  const te = useTranslations("Errors");
  const [pending, start] = useTransition();

  const toggle = () =>
    start(async () => {
      const r = await setProductStatus(id, !published);
      if (r.ok) toast.success(published ? t("unpublishedToast") : t("publishedToast"));
      else toast.error(te("actionFailed"));
    });

  return (
    <div className="flex items-center gap-1">
      <Button asChild variant="outline" size="sm">
        <Link href={`/supplier/products/${id}/edit`}>
          <Pencil aria-hidden /> {tc("edit")}
        </Link>
      </Button>
      <Button variant="ghost" size="sm" onClick={toggle} loading={pending} aria-label={published ? t("unpublishName", { name }) : t("publishName", { name })}>
        {!pending && (published ? <EyeOff aria-hidden /> : <Eye aria-hidden />)}
        <span className="hidden sm:inline">{published ? t("unpublish") : t("publish")}</span>
      </Button>
      <ConfirmButton
        trigger={
          <Button variant="ghost" size="sm" className="text-error hover:bg-error-soft" aria-label={t("deleteName", { name })}>
            <Trash2 aria-hidden />
          </Button>
        }
        title={t("deleteTitle")}
        description={t("deleteText", { name })}
        confirmLabel={tc("delete")}
        successMessage={t("deletedToast")}
        onConfirm={() => deleteProduct(id)}
      />
    </div>
  );
}
