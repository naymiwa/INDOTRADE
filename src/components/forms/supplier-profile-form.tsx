"use client";

import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { toast } from "sonner";
import { updateSupplierProfile } from "@/actions/supplier-profile";
import { ChoiceChips } from "@/components/workspace/choice-chips";
import { LogoPicker } from "@/components/workspace/image-picker";
import { invalidProps, useFormSubmit } from "@/components/workspace/use-form-submit";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FormSection } from "@/components/ui/field";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { CERTIFICATIONS, EMPLOYEE_RANGES, SUPPLIER_BUSINESS_TYPES, UNITS } from "@/lib/catalog/options";
import { PROVINCES, type CountryOption } from "@/lib/catalog/regions";
import { categoryVisual } from "@/lib/catalog/visuals";
import { useLabel } from "@/lib/i18n/labels";
import { useErrorText } from "./use-error-text";

export type SupplierProfileValues = {
  companyName: string;
  contactName: string;
  description: string;
  businessType: string;
  province: string;
  city: string;
  yearEstablished: string;
  website: string;
  employeeRange: string;
  monthlyCapacity: string;
  capacityUnit: string;
  facilities: string;
  customization: string;
  categories: string[];
  declaredCertifications: string[];
  exportMarkets: string[];
  logoFileId: string | null;
};

export function SupplierProfileForm({
  initial,
  countries,
  categories,
}: {
  initial: SupplierProfileValues;
  countries: CountryOption[];
  categories: { slug: string; name: string }[];
}) {
  const t = useTranslations("SupplierEdit");
  const ta = useTranslations("Auth");
  const tp = useTranslations("SupplierProfile");
  const tc = useTranslations("Common");
  const err = useErrorText();
  const businessType = useLabel("SupplierBusinessType");
  const cert = useLabel("Certification");
  const unit = useLabel("Units");
  const { state, onSubmit, pending } = useFormSubmit(updateSupplierProfile);
  const e = state.errors;

  useEffect(() => {
    if (state.ok) toast.success(t("saved"));
  }, [state, t]);

  const initials = initial.companyName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <form onSubmit={onSubmit} className="space-y-8" noValidate>
      {state.formError && <Alert tone="error">{err(state.formError)}</Alert>}

      <FormSection title={t("identity")} description={t("identityHint")}>
        <LogoPicker fileId={initial.logoFileId} initials={initials} error={err(e?.logo)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={ta("companyName")} htmlFor="companyName" error={err(e?.companyName)} className="sm:col-span-2">
            <Input id="companyName" name="companyName" defaultValue={initial.companyName} autoComplete="organization" {...invalidProps(e, "companyName")} />
          </Field>
          <Field label={t("contactName")} htmlFor="contactName" error={err(e?.contactName)}>
            <Input id="contactName" name="contactName" defaultValue={initial.contactName} autoComplete="name" {...invalidProps(e, "contactName")} />
          </Field>
          <Field label={tp("businessType")} htmlFor="businessType" error={err(e?.businessType)}>
            <NativeSelect id="businessType" name="businessType" defaultValue={initial.businessType} {...invalidProps(e, "businessType")}>
              {SUPPLIER_BUSINESS_TYPES.map((b) => (
                <option key={b} value={b}>
                  {businessType(b)}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label={tp("established")} htmlFor="yearEstablished" optional={tc("optional")} error={err(e?.yearEstablished)}>
            <Input id="yearEstablished" name="yearEstablished" inputMode="numeric" placeholder="2012" defaultValue={initial.yearEstablished} {...invalidProps(e, "yearEstablished")} />
          </Field>
          <Field label={tp("employees")} htmlFor="employeeRange" optional={tc("optional")} error={err(e?.employeeRange)}>
            <NativeSelect id="employeeRange" name="employeeRange" defaultValue={initial.employeeRange}>
              <option value="">{tc("notProvided")}</option>
              {EMPLOYEE_RANGES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label={tp("website")} htmlFor="website" optional={tc("optional")} error={err(e?.website)} className="sm:col-span-2">
            <Input id="website" name="website" type="url" placeholder="https://" defaultValue={initial.website} {...invalidProps(e, "website")} />
          </Field>
        </div>
      </FormSection>

      <FormSection title={t("story")} description={t("storyHint")}>
        <Field label={t("descriptionLabel")} htmlFor="description" hint={t("descriptionHint")} error={err(e?.description)}>
          <Textarea id="description" name="description" rows={5} defaultValue={initial.description} placeholder={t("descriptionPlaceholder")} {...invalidProps(e, "description")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("province")} htmlFor="province" error={err(e?.province)}>
            <NativeSelect id="province" name="province" defaultValue={initial.province} {...invalidProps(e, "province")}>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label={t("city")} htmlFor="city" optional={tc("optional")} error={err(e?.city)}>
            <Input id="city" name="city" defaultValue={initial.city} {...invalidProps(e, "city")} />
          </Field>
        </div>
      </FormSection>

      <FormSection title={tp("industries")} description={t("categoriesHint")}>
        <ChoiceChips
          name="categories"
          legend={tp("industries")}
          defaultValues={initial.categories}
          error={err(e?.categories)}
          options={categories.map((c) => ({ value: c.slug, label: c.name, icon: categoryVisual(c.slug).icon }))}
        />
      </FormSection>

      <FormSection title={tp("capabilities")} description={t("capabilitiesHint")}>
        <div className="grid grid-cols-[1fr_140px] gap-3">
          <Field label={tp("monthlyCapacity")} htmlFor="monthlyCapacity" optional={tc("optional")} error={err(e?.monthlyCapacity)}>
            <Input id="monthlyCapacity" name="monthlyCapacity" inputMode="numeric" placeholder="20" defaultValue={initial.monthlyCapacity} {...invalidProps(e, "monthlyCapacity")} />
          </Field>
          <Field label={t("unit")} htmlFor="capacityUnit" error={err(e?.capacityUnit)}>
            <NativeSelect id="capacityUnit" name="capacityUnit" defaultValue={initial.capacityUnit} {...invalidProps(e, "capacityUnit")}>
              <option value="">—</option>
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {unit(u)}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
        <Field label={tp("facilities")} htmlFor="facilities" optional={tc("optional")} error={err(e?.facilities)}>
          <Textarea id="facilities" name="facilities" rows={3} defaultValue={initial.facilities} placeholder={t("facilitiesPlaceholder")} />
        </Field>
        <Field label={tp("customization")} htmlFor="customization" optional={tc("optional")} error={err(e?.customization)}>
          <Textarea id="customization" name="customization" rows={3} defaultValue={initial.customization} placeholder={t("customizationPlaceholder")} />
        </Field>
      </FormSection>

      <FormSection title={tp("certifications")} description={t("certificationsHint")}>
        <ChoiceChips
          name="declaredCertifications"
          legend={tp("certifications")}
          defaultValues={initial.declaredCertifications}
          error={err(e?.declaredCertifications)}
          options={CERTIFICATIONS.map((c) => ({ value: c, label: cert(c) }))}
        />
        <p className="flex items-start gap-2 rounded-xl bg-sun-100/60 p-3 text-[13px] leading-relaxed text-bark-700">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            {t("declaredExplain")}{" "}
            <Link href="/supplier/documents" className="font-semibold underline underline-offset-2">
              {t("goDocuments")}
            </Link>
          </span>
        </p>
      </FormSection>

      <FormSection title={tp("exportMarkets")} description={t("marketsHint")}>
        <ChoiceChips
          name="exportMarkets"
          legend={tp("exportMarkets")}
          defaultValues={initial.exportMarkets}
          error={err(e?.exportMarkets)}
          options={countries.filter((c) => c.code !== "ID").map((c) => ({ value: c.code, label: c.name }))}
        />
      </FormSection>

      <div className="sticky bottom-0 -mx-5 flex justify-end border-t border-line bg-surface/95 px-5 py-4 backdrop-blur md:-mx-8 md:px-8">
        <Button type="submit" loading={pending}>
          {tc("saveChanges")}
        </Button>
      </div>
    </form>
  );
}
