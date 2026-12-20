"use client";

import { Send, Undo2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { toast } from "sonner";
import { declineInvite, submitQuotation, withdrawQuotation } from "@/actions/quotations";
import { ConfirmButton } from "@/components/workspace/confirm-button";
import { invalidProps, useFormSubmit } from "@/components/workspace/use-form-submit";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { CURRENCIES, INCOTERMS } from "@/lib/catalog/options";
import { useErrorText } from "./use-error-text";

export type QuotationValues = {
  unitPrice: string;
  currency: string;
  moq: string;
  availableQuantity: string;
  leadTimeDays: string;
  paymentTerms: string;
  incoterms: string;
  validUntil: string;
  notes: string;
};

export function QuotationForm({
  rfqId,
  unitLabel,
  initial,
  hasQuote,
  canWithdraw,
}: {
  rfqId: string;
  unitLabel: string;
  initial: QuotationValues;
  hasQuote: boolean;
  canWithdraw: boolean;
}) {
  const t = useTranslations("SupplierRfq");
  const tc = useTranslations("Common");
  const err = useErrorText();
  const { state, onSubmit, pending } = useFormSubmit(submitQuotation);
  const e = state.errors;

  useEffect(() => {
    if (state.ok) toast.success(state.message === "updated" ? t("updatedToast") : t("submittedToast"));
  }, [state, t]);

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <input type="hidden" name="rfqId" value={rfqId} />
      {state.formError && <Alert tone="error">{err(state.formError)}</Alert>}
      <div className="grid grid-cols-[1fr_110px] gap-3">
        <Field label={t("unitPrice", { unit: unitLabel })} htmlFor="unitPrice" error={err(e?.unitPrice)}>
          <Input id="unitPrice" name="unitPrice" inputMode="decimal" placeholder="3.85" defaultValue={initial.unitPrice} {...invalidProps(e, "unitPrice")} />
        </Field>
        <Field label={t("currency")} htmlFor="currency" error={err(e?.currency)}>
          <NativeSelect id="currency" name="currency" defaultValue={initial.currency}>
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t("leadTime")} htmlFor="leadTimeDays" error={err(e?.leadTimeDays)}>
          <Input id="leadTimeDays" name="leadTimeDays" inputMode="numeric" defaultValue={initial.leadTimeDays} {...invalidProps(e, "leadTimeDays")} />
        </Field>
        <Field label={t("moq", { unit: unitLabel })} htmlFor="moq" optional={tc("optional")} error={err(e?.moq)}>
          <Input id="moq" name="moq" inputMode="numeric" defaultValue={initial.moq} {...invalidProps(e, "moq")} />
        </Field>
        <Field label={t("available", { unit: unitLabel })} htmlFor="availableQuantity" optional={tc("optional")} error={err(e?.availableQuantity)}>
          <Input id="availableQuantity" name="availableQuantity" inputMode="numeric" defaultValue={initial.availableQuantity} {...invalidProps(e, "availableQuantity")} />
        </Field>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
        <Field label={t("payment")} htmlFor="paymentTerms" error={err(e?.paymentTerms)}>
          <Input id="paymentTerms" name="paymentTerms" placeholder={t("paymentPlaceholder")} defaultValue={initial.paymentTerms} {...invalidProps(e, "paymentTerms")} />
        </Field>
        <Field label="Incoterms" htmlFor="incoterms" optional={tc("optional")} error={err(e?.incoterms)}>
          <NativeSelect id="incoterms" name="incoterms" defaultValue={initial.incoterms}>
            <option value="">—</option>
            {INCOTERMS.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>
      <Field label={t("validUntil")} htmlFor="validUntil" error={err(e?.validUntil)} className="sm:max-w-56">
        <Input id="validUntil" name="validUntil" type="date" defaultValue={initial.validUntil} {...invalidProps(e, "validUntil")} />
      </Field>
      <Field label={t("notes")} htmlFor="notes" optional={tc("optional")} error={err(e?.notes)}>
        <Textarea id="notes" name="notes" rows={3} defaultValue={initial.notes} placeholder={t("notesPlaceholder")} />
      </Field>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
        {canWithdraw && <WithdrawButton rfqId={rfqId} />}
        <Button type="submit" loading={pending}>
          <Send aria-hidden /> {hasQuote ? t("update") : t("submit")}
        </Button>
      </div>
    </form>
  );
}

function WithdrawButton({ rfqId }: { rfqId: string }) {
  const t = useTranslations("SupplierRfq");
  return (
    <ConfirmButton
      trigger={
        <Button type="button" variant="ghost">
          <Undo2 aria-hidden /> {t("withdraw")}
        </Button>
      }
      title={t("withdrawTitle")}
      description={t("withdrawText")}
      confirmLabel={t("withdraw")}
      successMessage={t("withdrawnToast")}
      onConfirm={() => withdrawQuotation(rfqId)}
    />
  );
}

export function DeclineInviteButton({ rfqId }: { rfqId: string }) {
  const t = useTranslations("SupplierRfq");
  return (
    <ConfirmButton
      trigger={
        <Button variant="outline">
          <X aria-hidden /> {t("decline")}
        </Button>
      }
      title={t("declineTitle")}
      description={t("declineText")}
      confirmLabel={t("decline")}
      successMessage={t("declinedToast")}
      onConfirm={() => declineInvite(rfqId)}
    />
  );
}
