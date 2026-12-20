"use client";

import { Clock, MapPin, Rocket, Save } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { saveProduct } from "@/actions/products";
import { usePriceLabel } from "@/components/products/product-card";
import { ImagePicker } from "@/components/workspace/image-picker";
import { invalidProps, useFormSubmit } from "@/components/workspace/use-form-submit";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { attributesFor } from "@/lib/catalog/attributes";
import { CURRENCIES, UNITS } from "@/lib/catalog/options";
import { categoryVisual } from "@/lib/catalog/visuals";
import { useLabel } from "@/lib/i18n/labels";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";
import { AVAILABILITY, MAX_PRODUCT_IMAGES } from "@/lib/validations/supplier";
import { useErrorText } from "./use-error-text";

export type ProductFormValues = {
  id: string | null;
  category: string;
  name: string;
  description: string;
  origin: string;
  moq: string;
  moqUnit: string;
  priceMin: string;
  priceMax: string;
  currency: string;
  priceUnit: string;
  leadTimeDays: string;
  monthlyCapacity: string;
  capacityUnit: string;
  availability: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  attributes: Record<string, string>;
  images: { id: string; fileId: string }[];
};

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <Card className="p-5 md:p-6">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      {hint && <p className="mt-0.5 text-[13px] text-muted">{hint}</p>}
      <div className="mt-4 grid gap-4">{children}</div>
    </Card>
  );
}

export function ProductForm({
  initial,
  categories,
  profilePublished,
}: {
  initial: ProductFormValues;
  categories: { slug: string; name: string }[];
  profilePublished: boolean;
}) {
  const t = useTranslations("ProductForm");
  const tp = useTranslations("Products");
  const tc = useTranslations("Common");
  const err = useErrorText();
  const unit = useLabel("Units");
  const attr = useLabel("Attributes");
  const availability = useLabel("Availability");
  const locale = useLocale();
  const price = usePriceLabel();
  const { state, onSubmit, pending } = useFormSubmit(saveProduct);
  const e = state.errors;

  // Live values for the preview card and the category-aware fields.
  const [live, setLive] = useState(initial);
  const set = (name: string, value: string) => setLive((l) => ({ ...l, [name]: value }));
  const defs = attributesFor(live.category);
  const catName = categories.find((c) => c.slug === live.category)?.name ?? "";
  const num = (v: string) => (/^\d+(\.\d+)?$/.test(v) ? Number(v) : null);

  return (
    <form
      onSubmit={onSubmit}
      onChange={(ev) => {
        const el = ev.target as unknown as HTMLInputElement;
        if (el.name && el.type !== "file" && el.type !== "hidden") set(el.name, el.value);
      }}
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]"
      noValidate
    >
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      <div className="min-w-0 space-y-6">
        {state.formError && <Alert tone="error">{err(state.formError)}</Alert>}

        <Section title={t("categoryTitle")} hint={t("categoryHint")}>
          <fieldset aria-describedby={e?.category ? "category-error" : undefined}>
            <legend className="sr-only">{t("categoryTitle")}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {categories.map((c) => {
                const { icon: Icon, tint, ink } = categoryVisual(c.slug);
                return (
                  <label key={c.slug} className="cursor-pointer">
                    <input type="radio" name="category" value={c.slug} defaultChecked={initial.category === c.slug} className="peer sr-only" />
                    <span
                      className={cn(
                        "flex h-full flex-col items-start gap-2 rounded-xl border border-line bg-surface p-3 text-[13px] font-medium leading-snug transition-colors",
                        "hover:border-bark-700/40 peer-checked:border-bark-800 peer-checked:bg-bark-800 peer-checked:text-white",
                        "peer-focus-visible:ring-2 peer-focus-visible:ring-sun-400/70",
                      )}
                    >
                      <span className={cn("grid size-8 place-items-center rounded-lg", tint, ink)}>
                        <Icon className="size-4" aria-hidden />
                      </span>
                      {c.name}
                    </span>
                  </label>
                );
              })}
            </div>
            {e?.category && (
              <p id="category-error" role="alert" className="mt-1.5 text-[13px] text-error">
                {err(e.category)}
              </p>
            )}
          </fieldset>
        </Section>

        <Section title={t("basicsTitle")}>
          <Field label={t("name")} htmlFor="name" error={err(e?.name)}>
            <Input id="name" name="name" defaultValue={initial.name} placeholder={t("namePlaceholder")} {...invalidProps(e, "name")} />
          </Field>
          <Field label={t("descriptionLabel")} htmlFor="description" hint={t("descriptionHint")} error={err(e?.description)}>
            <Textarea id="description" name="description" rows={5} defaultValue={initial.description} {...invalidProps(e, "description")} />
          </Field>
          <Field label={tp("origin")} htmlFor="origin" hint={t("originHint")} error={err(e?.origin)}>
            <Input id="origin" name="origin" defaultValue={initial.origin} {...invalidProps(e, "origin")} />
          </Field>
        </Section>

        <Section title={t("specsTitle", { category: catName })} hint={t("specsHint")}>
          {/* key = category, so switching category gives a fresh set of fields */}
          <div key={live.category} className="grid gap-4 sm:grid-cols-2">
            {defs.map((d) => (
              <Field key={d.key} label={d.unit ? `${attr(d.key)} (${d.unit})` : attr(d.key)} htmlFor={`attr_${d.key}`} optional={tc("optional")} error={err(e?.[`attr_${d.key}`])}>
                <Input id={`attr_${d.key}`} name={`attr_${d.key}`} defaultValue={initial.attributes[d.key] ?? ""} {...invalidProps(e, `attr_${d.key}`)} />
              </Field>
            ))}
          </div>
        </Section>

        <Section title={t("commercialTitle")} hint={t("commercialHint")}>
          <div className="grid grid-cols-[1fr_130px] gap-3">
            <Field label={tp("moq")} htmlFor="moq" error={err(e?.moq)}>
              <Input id="moq" name="moq" inputMode="numeric" defaultValue={initial.moq} {...invalidProps(e, "moq")} />
            </Field>
            <Field label={t("unit")} htmlFor="moqUnit" error={err(e?.moqUnit)}>
              <NativeSelect id="moqUnit" name="moqUnit" defaultValue={initial.moqUnit}>
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {unit(u)}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          </div>

          <div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_110px_130px]">
              <Field label={t("priceMin")} htmlFor="priceMin" optional={tc("optional")} error={err(e?.priceMin)}>
                <Input id="priceMin" name="priceMin" inputMode="decimal" placeholder="2.40" defaultValue={initial.priceMin} {...invalidProps(e, "priceMin")} />
              </Field>
              <Field label={t("priceMax")} htmlFor="priceMax" optional={tc("optional")} error={err(e?.priceMax)}>
                <Input id="priceMax" name="priceMax" inputMode="decimal" placeholder="2.90" defaultValue={initial.priceMax} {...invalidProps(e, "priceMax")} />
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
              <Field label={t("perUnit")} htmlFor="priceUnit" error={err(e?.priceUnit)}>
                <NativeSelect id="priceUnit" name="priceUnit" defaultValue={initial.priceUnit} {...invalidProps(e, "priceUnit")}>
                  <option value="">—</option>
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {unit(u)}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            </div>
            <p className="mt-1.5 text-[13px] text-muted">{t("priceHint")}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_130px]">
            <Field label={t("leadTime")} htmlFor="leadTimeDays" optional={tc("optional")} error={err(e?.leadTimeDays)}>
              <Input id="leadTimeDays" name="leadTimeDays" inputMode="numeric" placeholder="21" defaultValue={initial.leadTimeDays} {...invalidProps(e, "leadTimeDays")} />
            </Field>
            <Field label={t("capacity")} htmlFor="monthlyCapacity" optional={tc("optional")} error={err(e?.monthlyCapacity)}>
              <Input id="monthlyCapacity" name="monthlyCapacity" inputMode="numeric" defaultValue={initial.monthlyCapacity} {...invalidProps(e, "monthlyCapacity")} />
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

          <Field label={t("availability")} htmlFor="availability" error={err(e?.availability)} className="sm:max-w-xs">
            <NativeSelect id="availability" name="availability" defaultValue={initial.availability}>
              {AVAILABILITY.map((a) => (
                <option key={a} value={a}>
                  {availability(a)}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </Section>
      </div>

      {/* Right rail: photos, live preview, actions */}
      <aside className="space-y-4 lg:sticky lg:top-6">
        <Card className="p-4">
          <h2 className="mb-3 text-[15px] font-semibold">{t("photos")}</h2>
          <ImagePicker existing={initial.images} max={MAX_PRODUCT_IMAGES} error={err(e?.images)} />
        </Card>

        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">{t("previewTitle")}</p>
          <div className="mt-2 rounded-xl border border-line p-3">
            <span className="text-xs font-medium text-sage-700">{catName}</span>
            <p className="mt-0.5 font-semibold leading-snug">{live.name || t("namePlaceholder")}</p>
            <dl className="mt-3 grid gap-1 border-t border-line pt-2 text-[13px]">
              <div className="flex justify-between gap-2">
                <dt className="text-muted">{tp("moq")}</dt>
                <dd className="font-medium">{num(live.moq) ? `${formatNumber(Number(live.moq), locale)} ${unit(live.moqUnit)}` : "—"}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">{tp("price")}</dt>
                <dd className="text-right font-medium">
                  {price({ priceMin: num(live.priceMin), priceMax: num(live.priceMax), currency: live.currency, priceUnit: live.priceUnit || null })}
                </dd>
              </div>
              <div className="flex justify-between gap-2 text-muted">
                <dd className="flex min-w-0 items-center gap-1 truncate">
                  <MapPin className="size-3.5 shrink-0" aria-hidden />
                  {live.origin}
                </dd>
                {num(live.leadTimeDays) && (
                  <dd className="flex shrink-0 items-center gap-1">
                    <Clock className="size-3.5" aria-hidden />
                    {tc("days", { count: Number(live.leadTimeDays) })}
                  </dd>
                )}
              </div>
            </dl>
          </div>
        </Card>

        <Card className="space-y-2 p-4">
          <Button type="submit" name="intent" value="publish" className="w-full" loading={pending}>
            <Rocket aria-hidden /> {initial.status === "PUBLISHED" ? t("saveLive") : t("publish")}
          </Button>
          <Button type="submit" name="intent" value="draft" variant="outline" className="w-full" disabled={pending}>
            <Save aria-hidden /> {initial.status === "PUBLISHED" ? t("moveToDraft") : t("saveDraft")}
          </Button>
          {!profilePublished && <p className="pt-1 text-[13px] leading-relaxed text-warning">{t("profileDraftNote")}</p>}
        </Card>
      </aside>
    </form>
  );
}
