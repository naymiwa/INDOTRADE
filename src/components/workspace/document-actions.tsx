"use client";

import { ExternalLink, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { toast } from "sonner";
import { deleteDocument, setDocumentVisibility } from "@/actions/documents";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/input";
import { VISIBILITIES } from "@/lib/validations/supplier";
import { ConfirmButton } from "./confirm-button";

export function DocumentActions({ id, fileId, name, visibility }: { id: string; fileId: string; name: string; visibility: string }) {
  const t = useTranslations("SupplierDocuments");
  const tc = useTranslations("Common");
  const te = useTranslations("Errors");
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor={`vis-${id}`}>
        {t("visibilityFor", { name })}
      </label>
      <NativeSelect
        id={`vis-${id}`}
        defaultValue={visibility}
        disabled={pending}
        className="h-8 w-auto min-w-36 text-[13px]"
        onChange={(e) => {
          const v = e.currentTarget.value;
          start(async () => {
            const label = t(`vis_${v as (typeof VISIBILITIES)[number]}`);
            const r = await setDocumentVisibility(id, v);
            if (r.ok) toast.success(t("visibilityToast", { visibility: label }));
            else toast.error(te("actionFailed"));
          });
        }}
      >
        {VISIBILITIES.map((v) => (
          <option key={v} value={v}>
            {t(`vis_${v}`)}
          </option>
        ))}
      </NativeSelect>
      <Button asChild variant="outline" size="sm">
        <a href={`/api/files/${fileId}`} target="_blank" rel="noopener noreferrer">
          <ExternalLink aria-hidden /> {t("open")}
        </a>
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
        onConfirm={() => deleteDocument(id)}
      />
    </div>
  );
}
