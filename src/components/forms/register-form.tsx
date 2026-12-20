"use client";

import { Building2, Globe2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { register } from "@/actions/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, NativeSelect } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { BUYER_BUSINESS_TYPES, SUPPLIER_BUSINESS_TYPES } from "@/lib/catalog/options";
import { PROVINCES, type CountryOption } from "@/lib/catalog/regions";
import { useLabel } from "@/lib/i18n/labels";
import { cn } from "@/lib/utils/cn";
import { initialFormState } from "@/lib/validations/form";
import { PasswordInput } from "./password-input";
import { useErrorText } from "./use-error-text";

type Role = "BUYER" | "SUPPLIER";

export function RegisterForm({ initialRole, countries }: { initialRole: Role; countries: CountryOption[] }) {
  const t = useTranslations("Auth");
  const tf = useTranslations("Footer");
  const err = useErrorText();
  const buyerType = useLabel("BuyerBusinessType");
  const supplierType = useLabel("SupplierBusinessType");
  const [state, action, pending] = useActionState(register, initialFormState);
  const [role, setRole] = useState<Role>((state.values?.role as Role) ?? initialRole);
  const v = state.values ?? {};
  const e = state.errors ?? {};

  const invalid = (name: string) => ({
    "aria-invalid": !!e[name],
    "aria-describedby": e[name] ? `${name}-error` : undefined,
  });

  const roles = [
    { value: "BUYER" as const, icon: Globe2, title: t("roleBuyer"), text: t("roleBuyerText") },
    { value: "SUPPLIER" as const, icon: Building2, title: t("roleSupplier"), text: t("roleSupplierText") },
  ];

  return (
    <form action={action} className="space-y-6" noValidate>
      {state.formError && <Alert tone="error">{err(state.formError)}</Alert>}

      <fieldset>
        <legend className="mb-3 text-sm font-semibold">{t("roleQuestion")}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {roles.map(({ value, icon: Icon, title, text }) => (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer gap-3 rounded-2xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sun-400",
                role === value ? "border-bark-800 bg-sage-50" : "border-line bg-surface hover:border-line-strong",
              )}
            >
              <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} className="sr-only" />
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", role === value ? "bg-sage-400 text-bark-900" : "bg-surface-2 text-bark-700")}>
                <Icon className="size-5" aria-hidden />
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-muted">{text}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("fullName")} htmlFor="fullName" error={err(e.fullName)}>
          <Input id="fullName" name="fullName" autoComplete="name" defaultValue={v.fullName} {...invalid("fullName")} />
        </Field>
        <Field label={t("companyName")} htmlFor="companyName" error={err(e.companyName)}>
          <Input id="companyName" name="companyName" autoComplete="organization" defaultValue={v.companyName} {...invalid("companyName")} />
        </Field>
        <Field label={t("email")} htmlFor="email" error={err(e.email)} className="sm:col-span-2">
          <Input id="email" name="email" type="email" autoComplete="email" defaultValue={v.email} {...invalid("email")} />
        </Field>
        <Field label={t("password")} htmlFor="password" hint={t("passwordHint")} error={err(e.password)} className="sm:col-span-2">
          <PasswordInput id="password" name="password" autoComplete="new-password" {...invalid("password")} />
        </Field>

        {role === "BUYER" ? (
          <Field label={t("country")} htmlFor="country" error={err(e.country)}>
            <NativeSelect id="country" name="country" defaultValue={v.country ?? ""} {...invalid("country")}>
              <option value="" disabled>
                {t("chooseCountry")}
              </option>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </NativeSelect>
          </Field>
        ) : (
          <Field label={t("province")} htmlFor="province" error={err(e.province)}>
            <NativeSelect id="province" name="province" defaultValue={v.province ?? ""} {...invalid("province")}>
              <option value="" disabled>
                {t("chooseProvince")}
              </option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </NativeSelect>
          </Field>
        )}
        <Field label={t("businessType")} htmlFor="businessType" error={err(e.businessType)}>
          <NativeSelect key={role} id="businessType" name="businessType" defaultValue={v.role === role ? v.businessType ?? "" : ""} {...invalid("businessType")}>
            <option value="" disabled>
              {t("chooseBusinessType")}
            </option>
            {(role === "BUYER" ? BUYER_BUSINESS_TYPES : SUPPLIER_BUSINESS_TYPES).map((b) => (
              <option key={b} value={b}>
                {role === "BUYER" ? buyerType(b) : supplierType(b)}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>

      <p className="text-[13px] text-muted">
        {t("agree")}{" "}
        <Link href="/terms" className="underline underline-offset-2">
          {tf("terms")}
        </Link>
        {" · "}
        <Link href="/privacy" className="underline underline-offset-2">
          {tf("privacy")}
        </Link>
      </p>
      <Button type="submit" size="lg" className="w-full" loading={pending}>
        {t("submitRegister")}
      </Button>
    </form>
  );
}
