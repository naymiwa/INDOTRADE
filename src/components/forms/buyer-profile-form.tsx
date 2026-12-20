"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { updateBuyerProfile } from "@/actions/profile";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FormSection } from "@/components/ui/field";
import { Input, NativeSelect } from "@/components/ui/input";
import { BUYER_BUSINESS_TYPES } from "@/lib/catalog/options";
import type { CountryOption } from "@/lib/catalog/regions";
import { useLabel } from "@/lib/i18n/labels";
import { initialFormState } from "@/lib/validations/form";
import { useErrorText } from "./use-error-text";

export type BuyerProfileValues = {
  email: string;
  fullName: string;
  companyName: string;
  country: string;
  businessType: string;
  phone: string;
  preferredLanguage: string;
};

export function BuyerProfileForm({ initial, countries }: { initial: BuyerProfileValues; countries: CountryOption[] }) {
  const t = useTranslations("BuyerProfile");
  const ta = useTranslations("Auth");
  const tc = useTranslations("Common");
  const tl = useTranslations("Language");
  const err = useErrorText();
  const businessType = useLabel("BuyerBusinessType");
  const [state, action, pending] = useActionState(updateBuyerProfile, initialFormState);
  const v = { ...initial, ...state.values };
  const e = state.errors ?? {};

  useEffect(() => {
    if (!state.ok) return;
    toast.success(t("saved"));
  }, [state, t]);

  const invalid = (name: string) => ({
    "aria-invalid": !!e[name],
    "aria-describedby": e[name] ? `${name}-error` : undefined,
  });

  return (
    <form action={action} className="space-y-8" noValidate>
      {state.formError && <Alert tone="error">{err(state.formError)}</Alert>}

      <FormSection title={t("personal")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={ta("fullName")} htmlFor="fullName" error={err(e.fullName)}>
            <Input id="fullName" name="fullName" autoComplete="name" defaultValue={v.fullName} {...invalid("fullName")} />
          </Field>
          <Field label={ta("email")} htmlFor="email" hint={t("emailNote")}>
            <Input id="email" value={initial.email} readOnly disabled aria-describedby="email-hint" />
          </Field>
          <Field label={t("phone")} htmlFor="phone" hint={t("phoneHint")} optional={tc("optional")} error={err(e.phone)}>
            <Input id="phone" name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} {...invalid("phone")} />
          </Field>
        </div>
      </FormSection>

      <FormSection title={t("company")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={ta("companyName")} htmlFor="companyName" error={err(e.companyName)} className="sm:col-span-2">
            <Input id="companyName" name="companyName" autoComplete="organization" defaultValue={v.companyName} {...invalid("companyName")} />
          </Field>
          <Field label={ta("country")} htmlFor="country" error={err(e.country)}>
            <NativeSelect id="country" name="country" defaultValue={v.country} {...invalid("country")}>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label={ta("businessType")} htmlFor="businessType" error={err(e.businessType)}>
            <NativeSelect id="businessType" name="businessType" defaultValue={v.businessType} {...invalid("businessType")}>
              {BUYER_BUSINESS_TYPES.map((b) => (
                <option key={b} value={b}>
                  {businessType(b)}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
      </FormSection>

      <FormSection title={t("preferences")}>
        <Field label={t("language")} htmlFor="preferredLanguage" hint={t("languageHint")} error={err(e.preferredLanguage)} className="max-w-xs">
          <NativeSelect id="preferredLanguage" name="preferredLanguage" defaultValue={v.preferredLanguage}>
            <option value="en">{tl("en")}</option>
            <option value="id">{tl("id")}</option>
          </NativeSelect>
        </Field>
      </FormSection>

      <div className="flex justify-end border-t border-line pt-6">
        <Button type="submit" loading={pending}>
          {tc("saveChanges")}
        </Button>
      </div>
    </form>
  );
}
