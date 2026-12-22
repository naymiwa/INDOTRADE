"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { reviewDocument } from "@/actions/admin";
import { useErrorText } from "@/components/forms/use-error-text";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/input";
import { invalidProps, useFormSubmit } from "@/components/workspace/use-form-submit";
import { useRouter } from "@/i18n/navigation";
import { REVIEW_DECISIONS } from "@/lib/validations/admin";

/** The admin's decision. The note field follows the choice: a source, a reason, or nothing. */
export function ReviewForm({ documentId, expired }: { documentId: string; expired: boolean }) {
  const t = useTranslations("Admin");
  const err = useErrorText();
  const router = useRouter();
  const [decision, setDecision] = useState<(typeof REVIEW_DECISIONS)[number] | null>(null);
  const { state, onSubmit, pending } = useFormSubmit(reviewDocument);

  useEffect(() => {
    if (state.ok) {
      toast.success(t("saved"));
      router.push("/admin/documents");
    }
  }, [state, t, router]);

  const kind = decision === "VERIFIED" ? "source" : decision === "REJECTED" ? "reason" : null;
  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      {state.formError && <Alert tone="error">{err(state.formError)}</Alert>}
      <input type="hidden" name="documentId" value={documentId} />
      <fieldset className="grid gap-2">
        <legend className="sr-only">{t("decision")}</legend>
        {REVIEW_DECISIONS.map((d) => {
          const disabled = d === "VERIFIED" && expired;
          return (
            <label key={d} className={disabled ? "opacity-50" : "cursor-pointer"}>
              <input type="radio" name="decision" value={d} disabled={disabled} checked={decision === d} onChange={() => setDecision(d)} className="peer sr-only" />
              <span className="block rounded-xl border border-line p-3 transition-colors peer-checked:border-bark-800 peer-checked:bg-surface-2 peer-focus-visible:ring-2 peer-focus-visible:ring-sun-400/70">
                <span className="block text-sm font-semibold">{t(d)}</span>
                <span className="block text-[13px] leading-snug text-muted">{t(`${d}Help`)}</span>
              </span>
            </label>
          );
        })}
      </fieldset>
      {kind && (
        <Field key={kind} label={t(kind)} htmlFor="note" hint={t(`${kind}Hint`)} error={err(state.errors?.note)}>
          <Textarea id="note" name="note" rows={3} maxLength={300} placeholder={t(`${kind}Placeholder`)} {...invalidProps(state.errors, "note")} />
        </Field>
      )}
      <Button type="submit" loading={pending} disabled={!decision}>
        {t("save")}
      </Button>
    </form>
  );
}
