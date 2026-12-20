"use client";

import { FileUp, Upload } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { uploadDocument } from "@/actions/documents";
import { VISIBILITY_ICONS } from "@/components/workspace/visibility-icons";
import { invalidProps, useFormSubmit } from "@/components/workspace/use-form-submit";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, NativeSelect } from "@/components/ui/input";
import { CERTIFICATIONS } from "@/lib/catalog/options";
import { useLabel } from "@/lib/i18n/labels";
import { cn } from "@/lib/utils/cn";
import { DOCUMENT_TYPE_KEYS, VISIBILITIES } from "@/lib/validations/supplier";
import { useErrorText } from "./use-error-text";

const ACCEPT = ["application/pdf", "image/jpeg", "image/png"];
const MAX_BYTES = 4 * 1024 * 1024;

function UploadForm({ onDone }: { onDone: () => void }) {
  const t = useTranslations("SupplierDocuments");
  const tc = useTranslations("Common");
  const tv = useTranslations("Validation");
  const err = useErrorText();
  const docType = useLabel("DocType");
  const cert = useLabel("Certification");
  const { state, onSubmit, pending } = useFormSubmit(uploadDocument);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const e = state.errors;

  useEffect(() => {
    if (state.ok) {
      toast.success(t("uploadedToast"));
      onDone();
    }
  }, [state, t, onDone]);

  const fileMessage = fileError ?? err(e?.file);

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      {state.formError && <Alert tone="error">{err(state.formError)}</Alert>}

      <label
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed p-4 transition-colors focus-within:ring-2 focus-within:ring-sun-400/70",
          file ? "border-sage-400 bg-sage-50" : "border-line-strong hover:border-sage-500",
          fileMessage && "border-error",
        )}
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface text-sage-700 shadow-sm">
          <FileUp className="size-5" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{file ? file.name : t("chooseFile")}</span>
          <span className="block text-[12px] text-muted">{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : t("fileRules")}</span>
        </span>
        <input
          type="file"
          name="file"
          accept={ACCEPT.join(",")}
          className="sr-only"
          aria-describedby={fileMessage ? "file-error" : undefined}
          onChange={(ev) => {
            const f = ev.currentTarget.files?.[0] ?? null;
            setFileError(null);
            if (f && !ACCEPT.includes(f.type)) setFileError(tv("fileType"));
            else if (f && f.size > MAX_BYTES) setFileError(tv("fileTooLarge"));
            setFile(f);
          }}
        />
      </label>
      {fileMessage && (
        <p id="file-error" role="alert" className="-mt-2 text-[13px] text-error">
          {fileMessage}
        </p>
      )}

      <Field label={t("name")} htmlFor="doc-name" error={err(e?.name)}>
        <Input id="doc-name" name="name" placeholder={t("namePlaceholder")} {...invalidProps(e, "name")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("type")} htmlFor="type" error={err(e?.type)}>
          <NativeSelect id="type" name="type" defaultValue="BUSINESS_LICENSE">
            {DOCUMENT_TYPE_KEYS.map((k) => (
              <option key={k} value={k}>
                {docType(k)}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label={t("backsClaim")} htmlFor="certification" optional={tc("optional")} error={err(e?.certification)}>
          <NativeSelect id="certification" name="certification" defaultValue="">
            <option value="">{t("noClaim")}</option>
            {CERTIFICATIONS.map((c) => (
              <option key={c} value={c}>
                {cert(c)}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label={t("issuer")} htmlFor="issuer" optional={tc("optional")} error={err(e?.issuer)}>
          <Input id="issuer" name="issuer" {...invalidProps(e, "issuer")} />
        </Field>
        <Field label={t("number")} htmlFor="documentNumber" optional={tc("optional")} error={err(e?.documentNumber)}>
          <Input id="documentNumber" name="documentNumber" {...invalidProps(e, "documentNumber")} />
        </Field>
        <Field label={t("issueDate")} htmlFor="issueDate" optional={tc("optional")} error={err(e?.issueDate)}>
          <Input id="issueDate" name="issueDate" type="date" {...invalidProps(e, "issueDate")} />
        </Field>
        <Field label={t("expiryDate")} htmlFor="expiryDate" optional={tc("optional")} error={err(e?.expiryDate)}>
          <Input id="expiryDate" name="expiryDate" type="date" {...invalidProps(e, "expiryDate")} />
        </Field>
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">{t("visibility")}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {VISIBILITIES.map((v) => {
            const Icon = VISIBILITY_ICONS[v];
            return (
              <label key={v} className="cursor-pointer">
                <input type="radio" name="visibility" value={v} defaultChecked={v === "BUYERS"} className="peer sr-only" />
                <span className="flex h-full flex-col gap-1 rounded-xl border border-line p-3 transition-colors peer-checked:border-bark-800 peer-checked:bg-surface-2 peer-focus-visible:ring-2 peer-focus-visible:ring-sun-400/70">
                  <span className="flex items-center gap-1.5 text-sm font-semibold">
                    <Icon className="size-4 text-sage-700" aria-hidden /> {t(`vis_${v}`)}
                  </span>
                  <span className="text-[12px] leading-snug text-muted">{t(`visHelp_${v}`)}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <p className="rounded-xl bg-surface-2 p-3 text-[13px] leading-relaxed text-bark-700">{t("uploadNote")}</p>

      <div className="flex justify-end">
        <Button type="submit" loading={pending}>
          <Upload aria-hidden /> {t("upload")}
        </Button>
      </div>
    </form>
  );
}

export function DocumentUploadDialog() {
  const t = useTranslations("SupplierDocuments");
  const tc = useTranslations("Common");
  const [open, setOpen] = useState(false);
  // A fresh form each time the dialog opens.
  const [round, setRound] = useState(0);
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setRound((r) => r + 1);
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Upload aria-hidden /> {t("upload")}
        </Button>
      </DialogTrigger>
      <DialogContent title={t("uploadTitle")} description={t("uploadText")} closeLabel={tc("close")} className="max-w-xl">
        <UploadForm key={round} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
