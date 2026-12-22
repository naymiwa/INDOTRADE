"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { answerAgentQuestions } from "@/actions/agent";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { useFormSubmit } from "@/components/workspace/use-form-submit";
import { UNITS } from "@/lib/catalog/options";
import { COUNTRY_CODES, countryName } from "@/lib/catalog/regions";
import { useLabel } from "@/lib/i18n/labels";
import { cn } from "@/lib/utils/cn";

type Question = "quantity" | "destination" | "delivery";

const DELIVERY = ["1m", "3m", "6m", "flexible", "date"] as const;

/** One question at a time. Every question must be answered before suppliers are shown. */
export function AgentQuestions({ runId, questions, buyerCountry }: { runId: string; questions: Question[]; buyerCountry: string }) {
  const t = useTranslations("Agent");
  const unitLabel = useLabel("Units");
  const locale = useLocale();
  const { state, onSubmit, pending } = useFormSubmit(answerAgentQuestions);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ quantity: "", unit: "", destinationCountry: "", delivery: "", deliveryDate: "" });
  const set = (patch: Partial<typeof answers>) => setAnswers((a) => ({ ...a, ...patch }));

  const question = questions[step];
  const last = step === questions.length - 1;
  const answered = {
    quantity: Number.isInteger(Number(answers.quantity)) && Number(answers.quantity) > 0 && !!answers.unit,
    destination: !!answers.destinationCountry,
    delivery: answers.delivery === "date" ? !!answers.deliveryDate : !!answers.delivery,
  }[question];
  const quickCountries = [...new Set([buyerCountry, "JP", "US", "SG"])].filter((c) => (COUNTRY_CODES as readonly string[]).includes(c));

  const chip = (active: boolean) =>
    cn("rounded-full border px-3.5 py-1.5 text-sm transition-colors", active ? "border-bark-800 bg-bark-800 text-white" : "border-line-strong bg-surface hover:bg-surface-2");

  return (
    <form
      onSubmit={(e) => {
        if (last) return onSubmit(e);
        e.preventDefault();
        if (answered) setStep(step + 1);
      }}
      noValidate
      className="space-y-4 rounded-2xl border border-sun-300 bg-surface p-5 shadow-[var(--shadow-card)]"
    >
      <input type="hidden" name="runId" value={runId} />
      {Object.entries(answers).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}

      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold">{t(`q_${question}`)}</h3>
        <span className="shrink-0 text-xs text-muted">
          {step + 1} / {questions.length}
        </span>
      </div>

      {question === "quantity" && (
        <div className="flex flex-wrap items-center gap-3">
          <Input type="number" min={1} step={1} inputMode="numeric" aria-label={t("fQuantity")} value={answers.quantity} onChange={(e) => set({ quantity: e.target.value })} className="w-40" />
          <NativeSelect aria-label={t("q_unit")} value={answers.unit} onChange={(e) => set({ unit: e.target.value })} className="w-44">
            <option value="">{t("q_unit")}</option>
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {unitLabel(u)}
              </option>
            ))}
          </NativeSelect>
        </div>
      )}

      {question === "destination" && (
        <div className="flex flex-wrap items-center gap-2">
          {quickCountries.map((c) => (
            <button key={c} type="button" aria-pressed={answers.destinationCountry === c} className={chip(answers.destinationCountry === c)} onClick={() => set({ destinationCountry: c })}>
              {countryName(c, locale)}
            </button>
          ))}
          <NativeSelect aria-label={t("q_other")} value={quickCountries.includes(answers.destinationCountry) ? "" : answers.destinationCountry} onChange={(e) => set({ destinationCountry: e.target.value })} className="w-52">
            <option value="">{t("q_other")}</option>
            {COUNTRY_CODES.filter((c) => !quickCountries.includes(c)).map((c) => (
              <option key={c} value={c}>
                {countryName(c, locale)}
              </option>
            ))}
          </NativeSelect>
        </div>
      )}

      {question === "delivery" && (
        <div className="flex flex-wrap items-center gap-2">
          {DELIVERY.map((d) => (
            <button key={d} type="button" aria-pressed={answers.delivery === d} className={chip(answers.delivery === d)} onClick={() => set({ delivery: d })}>
              {t(`q_delivery_${d}`)}
            </button>
          ))}
          {answers.delivery === "date" && (
            <Input type="date" aria-label={t("fDelivery")} min={new Date().toISOString().slice(0, 10)} value={answers.deliveryDate} onChange={(e) => set({ deliveryDate: e.target.value })} className="w-44" />
          )}
        </div>
      )}

      {state.formError && <Alert tone="error">{t("q_answerAll")}</Alert>}

      <div className="flex justify-between gap-2">
        <Button type="button" variant="ghost" disabled={step === 0 || pending} onClick={() => setStep(step - 1)}>
          {t("q_back")}
        </Button>
        <Button type="submit" loading={pending} disabled={!answered}>
          {last ? t("q_show") : t("q_next")}
        </Button>
      </div>
    </form>
  );
}
