"use client";

import { Bookmark, Lock, Search, Send, Save, UsersRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { saveRfq } from "@/actions/rfqs";
import { SupplierAvatar } from "@/components/suppliers/supplier-avatar";
import { ChoiceChips } from "@/components/workspace/choice-chips";
import { invalidProps, useFormSubmit } from "@/components/workspace/use-form-submit";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { CERTIFICATIONS, UNITS } from "@/lib/catalog/options";
import type { CountryOption } from "@/lib/catalog/regions";
import { categoryVisual } from "@/lib/catalog/visuals";
import { useLabel } from "@/lib/i18n/labels";
import { cn } from "@/lib/utils/cn";
import { MAX_INVITED_SUPPLIERS } from "@/lib/validations/rfq";
import { useErrorText } from "./use-error-text";

export type RfqFormValues = {
  id: string | null;
  category: string;
  title: string;
  productName: string;
  specifications: string;
  quantity: string;
  unit: string;
  destinationCountry: string;
  deliveryDate: string;
  packaging: string;
  requiredCertifications: string[];
  notes: string;
  visibility: "CATEGORY" | "INVITED";
  supplierIds: string[];
};

export type InvitableSupplier = {
  id: string;
  slug: string;
  companyName: string;
  province: string;
  logoFileId: string | null;
  isDemo: boolean;
  categories: string[];
  saved: boolean;
};

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <Card className="p-5 md:p-6">
      <h2 className="flex items-center gap-2.5 text-[15px] font-semibold">
        <span className="grid size-6 place-items-center rounded-full bg-sun-400 text-xs font-bold text-bark-900">{n}</span>
        {title}
      </h2>
      <div className="mt-4 grid gap-4">{children}</div>
    </Card>
  );
}

export function RfqForm({
  initial,
  categories,
  countries,
  suppliers,
  agentRunId,
}: {
  initial: RfqFormValues;
  /** Set when the form was opened from a Sourcing Agent proposal; saving links the RFQ to that run. */
  agentRunId?: string;
  categories: { slug: string; name: string }[];
  countries: CountryOption[];
  suppliers: InvitableSupplier[];
}) {
  const t = useTranslations("RfqForm");
  const tc = useTranslations("Common");
  const err = useErrorText();
  const unit = useLabel("Units");
  const cert = useLabel("Certification");
  const { state, onSubmit, pending } = useFormSubmit(saveRfq);
  const e = state.errors;

  const [category, setCategory] = useState(initial.category);
  const [visibility, setVisibility] = useState(initial.visibility);
  const [picked, setPicked] = useState<string[]>(initial.supplierIds);
  const [query, setQuery] = useState("");
  const [summary, setSummary] = useState({ quantity: initial.quantity, unit: initial.unit, country: initial.destinationCountry, productName: initial.productName });

  const inCategory = useMemo(() => suppliers.filter((s) => s.categories.includes(category)), [suppliers, category]);
  const listed = useMemo(() => {
    const q = query.trim().toLowerCase();
    // Picked first, then saved, then the rest of the category.
    const pool = suppliers.filter((s) => picked.includes(s.id) || s.categories.includes(category));
    return pool
      .filter((s) => !q || s.companyName.toLowerCase().includes(q) || s.province.toLowerCase().includes(q))
      .sort((a, b) => Number(picked.includes(b.id)) - Number(picked.includes(a.id)) || Number(b.saved) - Number(a.saved) || a.companyName.localeCompare(b.companyName));
  }, [suppliers, picked, category, query]);

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAX_INVITED_SUPPLIERS ? p : [...p, id]));
  const recipients = visibility === "CATEGORY" ? inCategory.length : picked.length;
  const countryName = countries.find((c) => c.code === summary.country)?.name ?? "";

  return (
    <form
      onSubmit={onSubmit}
      onChange={(ev) => {
        const el = ev.target as unknown as HTMLInputElement;
        if (el.name === "quantity" || el.name === "unit" || el.name === "productName") setSummary((s) => ({ ...s, [el.name]: el.value }));
        if (el.name === "destinationCountry") setSummary((s) => ({ ...s, country: el.value }));
      }}
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
      noValidate
    >
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      {agentRunId && <input type="hidden" name="agentRunId" value={agentRunId} />}
      {visibility === "INVITED" && picked.map((id) => <input key={id} type="hidden" name="supplierIds" value={id} />)}

      <div className="min-w-0 space-y-6">
        {state.formError && <Alert tone="error">{err(state.formError)}</Alert>}

        <Section n={1} title={t("whatTitle")}>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{t("category")}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {categories.map((c) => {
                const { icon: Icon, tint, ink } = categoryVisual(c.slug);
                return (
                  <label key={c.slug} className="cursor-pointer">
                    <input type="radio" name="category" value={c.slug} checked={category === c.slug} onChange={() => setCategory(c.slug)} className="peer sr-only" />
                    <span className="flex h-full items-center gap-2 rounded-xl border border-line bg-surface p-2.5 text-[13px] font-medium leading-snug transition-colors hover:border-bark-700/40 peer-checked:border-bark-800 peer-checked:bg-bark-800 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-sun-400/70">
                      <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg", tint, ink)}>
                        <Icon className="size-4" aria-hidden />
                      </span>
                      {c.name}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <Field label={t("productName")} htmlFor="productName" error={err(e?.productName)}>
            <Input id="productName" name="productName" defaultValue={initial.productName} placeholder={t("productNamePlaceholder")} {...invalidProps(e, "productName")} />
          </Field>
          <Field label={t("titleLabel")} htmlFor="title" hint={t("titleHint")} error={err(e?.title)}>
            <Input id="title" name="title" defaultValue={initial.title} placeholder={t("titlePlaceholder")} {...invalidProps(e, "title")} />
          </Field>
        </Section>

        <Section n={2} title={t("specTitle")}>
          <Field label={t("specifications")} htmlFor="specifications" hint={t("specHint")} error={err(e?.specifications)}>
            <Textarea id="specifications" name="specifications" rows={5} defaultValue={initial.specifications} placeholder={t("specPlaceholder")} {...invalidProps(e, "specifications")} />
          </Field>
          <Field label={t("packaging")} htmlFor="packaging" optional={tc("optional")} error={err(e?.packaging)}>
            <Input id="packaging" name="packaging" defaultValue={initial.packaging} placeholder={t("packagingPlaceholder")} />
          </Field>
          <div>
            <p className="mb-2 text-sm font-medium">
              {t("certifications")} <span className="font-normal text-muted">· {tc("optional")}</span>
            </p>
            <ChoiceChips name="requiredCertifications" legend={t("certifications")} defaultValues={initial.requiredCertifications} options={CERTIFICATIONS.map((c) => ({ value: c, label: cert(c) }))} />
          </div>
        </Section>

        <Section n={3} title={t("deliveryTitle")}>
          <div className="grid grid-cols-[1fr_130px] gap-3">
            <Field label={t("quantity")} htmlFor="quantity" error={err(e?.quantity)}>
              <Input id="quantity" name="quantity" inputMode="numeric" defaultValue={initial.quantity} {...invalidProps(e, "quantity")} />
            </Field>
            <Field label={t("unit")} htmlFor="unit" error={err(e?.unit)}>
              <NativeSelect id="unit" name="unit" defaultValue={initial.unit}>
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {unit(u)}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t("destination")} htmlFor="destinationCountry" error={err(e?.destinationCountry)}>
              <NativeSelect id="destinationCountry" name="destinationCountry" defaultValue={initial.destinationCountry} {...invalidProps(e, "destinationCountry")}>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field label={t("deliveryDate")} htmlFor="deliveryDate" optional={tc("optional")} error={err(e?.deliveryDate)}>
              <Input id="deliveryDate" name="deliveryDate" type="date" defaultValue={initial.deliveryDate} {...invalidProps(e, "deliveryDate")} />
            </Field>
          </div>
          <Field label={t("notes")} htmlFor="notes" optional={tc("optional")} error={err(e?.notes)}>
            <Textarea id="notes" name="notes" rows={3} defaultValue={initial.notes} placeholder={t("notesPlaceholder")} />
          </Field>
        </Section>

        <Section n={4} title={t("whoTitle")}>
          <fieldset className="grid gap-2 sm:grid-cols-2">
            <legend className="sr-only">{t("whoTitle")}</legend>
            {(["CATEGORY", "INVITED"] as const).map((v) => {
              const Icon = v === "CATEGORY" ? UsersRound : Lock;
              return (
                <label key={v} className="cursor-pointer">
                  <input type="radio" name="visibility" value={v} checked={visibility === v} onChange={() => setVisibility(v)} className="peer sr-only" />
                  <span className="flex h-full gap-3 rounded-xl border border-line p-3.5 transition-colors peer-checked:border-bark-800 peer-checked:bg-surface-2 peer-focus-visible:ring-2 peer-focus-visible:ring-sun-400/70">
                    <Icon className="mt-0.5 size-5 shrink-0 text-sage-700" aria-hidden />
                    <span>
                      <span className="block text-sm font-semibold">{t(`vis_${v}`)}</span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-muted">
                        {v === "CATEGORY" ? t("visHelp_CATEGORY", { count: inCategory.length }) : t("visHelp_INVITED", { max: MAX_INVITED_SUPPLIERS })}
                      </span>
                    </span>
                  </span>
                </label>
              );
            })}
          </fieldset>

          {visibility === "INVITED" && (
            <div className="rounded-xl border border-line">
              <div className="flex items-center gap-2 border-b border-line p-2.5">
                <Search className="ml-1 size-4 text-muted" aria-hidden />
                <input
                  type="search"
                  value={query}
                  onChange={(ev) => setQuery(ev.target.value)}
                  placeholder={t("searchSuppliers")}
                  aria-label={t("searchSuppliers")}
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-subtle"
                />
                <Badge tone={picked.length ? "sage" : "neutral"}>{t("pickedCount", { count: picked.length, max: MAX_INVITED_SUPPLIERS })}</Badge>
              </div>
              <ul className="max-h-80 divide-y divide-line overflow-y-auto" aria-describedby={e?.supplierIds ? "supplierIds-error" : undefined}>
                {listed.length === 0 && <li className="p-4 text-center text-sm text-muted">{t("noSuppliersInCategory")}</li>}
                {listed.map((s) => {
                  const on = picked.includes(s.id);
                  return (
                    <li key={s.id}>
                      <label className={cn("flex cursor-pointer items-center gap-3 px-3 py-2.5 hover:bg-surface-2", on && "bg-sage-50")}>
                        <input type="checkbox" checked={on} onChange={() => toggle(s.id)} disabled={!on && picked.length >= MAX_INVITED_SUPPLIERS} className="size-4 accent-bark-800" />
                        <SupplierAvatar name={s.companyName} logoFileId={s.logoFileId} className="size-9 text-xs" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{s.companyName}</span>
                          <span className="block text-[12px] text-muted">{s.province}</span>
                        </span>
                        {s.saved && <Bookmark className="size-4 fill-sun-400 text-sun-500" aria-label={t("saved")} />}
                        {s.isDemo && <Badge tone="demo">{tc("demo")}</Badge>}
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          {e?.supplierIds && (
            <p id="supplierIds-error" role="alert" className="text-[13px] text-error">
              {err(e.supplierIds)}
            </p>
          )}
        </Section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-6">
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">{t("summary")}</p>
          <p className="mt-2 font-semibold leading-snug">{summary.productName || t("productNamePlaceholder")}</p>
          <p className="mt-1 text-sm text-bark-700">
            {summary.quantity ? `${summary.quantity} ${unit(summary.unit)}` : "—"} → {countryName}
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-surface-2 p-2.5 text-[13px]">
            <UsersRound className="size-4 text-sage-700" aria-hidden />
            {t("recipients", { count: recipients })}
          </div>
        </Card>
        <Card className="space-y-2 p-4">
          <Button type="submit" name="intent" value="submit" className="w-full" loading={pending}>
            <Send aria-hidden /> {t("submit")}
          </Button>
          <Button type="submit" name="intent" value="draft" variant="outline" className="w-full" disabled={pending}>
            <Save aria-hidden /> {t("saveDraft")}
          </Button>
          <p className="pt-1 text-[12px] leading-relaxed text-muted">{t("privacyNote")}</p>
        </Card>
      </aside>
    </form>
  );
}
