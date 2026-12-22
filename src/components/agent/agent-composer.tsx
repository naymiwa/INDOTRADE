"use client";

import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { startAgentRun } from "@/actions/agent";
import { useErrorText } from "@/components/forms/use-error-text";
import { Button } from "@/components/ui/button";
import { invalidProps, useFormSubmit } from "@/components/workspace/use-form-submit";
import { MAX_AGENT_INPUT } from "@/lib/ai/brief";
import { cn } from "@/lib/utils/cn";

const REJECTIONS = ["reject_gibberish", "reject_unclear", "reject_off_topic", "reject_prohibited"] as const;

/** Free-text request box. While the server works, it walks through the agent's three stages. */
export function AgentComposer() {
  const t = useTranslations("Agent");
  const err = useErrorText();
  const ref = useRef<HTMLTextAreaElement>(null);
  const { state, onSubmit, pending } = useFormSubmit(startAgentRun);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (!pending) return;
    const timers = [setTimeout(() => setStage(1), 1600), setTimeout(() => setStage(2), 3600)];
    return () => {
      timers.forEach(clearTimeout);
      setStage(0);
    };
  }, [pending]);

  const examples = [t("example1"), t("example2"), t("example3")];
  const rejected = REJECTIONS.find((r) => r === state.formError);
  const error = rejected ? undefined : err(state.errors?.request ?? state.formError);

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-2xl border border-line bg-[linear-gradient(120deg,#F5F8EC,#FFF3D9)] p-4 md:p-6">
      <label htmlFor="request" className="text-[15px] font-semibold">
        {t("promptLabel")}
      </label>
      <textarea
        ref={ref}
        id="request"
        name="request"
        rows={4}
        maxLength={MAX_AGENT_INPUT}
        defaultValue={state.values?.request}
        placeholder={t("placeholder")}
        disabled={pending}
        {...invalidProps(state.errors, "request")}
        className="mt-3 w-full resize-y rounded-xl border border-line-strong bg-surface px-4 py-3 text-[15px] leading-relaxed outline-none placeholder:text-subtle focus-visible:border-bark-800 focus-visible:ring-2 focus-visible:ring-sun-400/70 disabled:opacity-60"
      />
      {error && (
        <p id="request-error" role="alert" className="mt-1.5 text-[13px] text-error">
          {error}
        </p>
      )}

      {rejected && !pending && (
        <div role="alert" className="mt-3 rounded-xl border border-sun-300 bg-surface px-4 py-3 text-sm">
          <p className="font-medium">{t(rejected)}</p>
          <p className="mt-2 text-muted">{t("rejectHelpTitle")}</p>
          <ul className="mt-1 list-disc pl-5 text-muted">
            <li>{t("rejectHelp1")}</li>
            <li>{t("rejectHelp2")}</li>
            <li>{t("rejectHelp3")}</li>
          </ul>
          <p className="mt-2">{t("rejectExample")}</p>
        </div>
      )}

      <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-muted">{t("examplesLabel")}</span>
          {examples.map((ex, i) => (
            <button
              key={i}
              type="button"
              disabled={pending}
              onClick={() => {
                if (ref.current) {
                  ref.current.value = ex;
                  ref.current.focus();
                }
              }}
              title={ex}
              className="max-w-[16rem] truncate rounded-full border border-line bg-surface/80 px-3 py-1 text-xs text-bark-700 transition-colors hover:border-line-strong hover:bg-surface"
            >
              {ex}
            </button>
          ))}
        </div>
        <Button type="submit" size="lg" loading={pending} className="shrink-0">
          {!pending && <Sparkles aria-hidden />} {t("run")}
        </Button>
      </div>

      {pending && (
        <ol className="mt-4 grid gap-2 sm:grid-cols-3" aria-live="polite">
          {[t("running1"), t("running2"), t("running3")].map((label, i) => (
            <li
              key={i}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3 py-2 text-[13px] transition-colors",
                i < stage ? "border-sage-200 bg-sage-50 text-sage-800" : i === stage ? "border-sun-300 bg-surface text-ink" : "border-line bg-surface/60 text-subtle",
              )}
            >
              <span className={cn("size-2 shrink-0 rounded-full", i < stage ? "bg-sage-500" : i === stage ? "animate-pulse bg-sun-500" : "bg-line-strong")} />
              {label}
            </li>
          ))}
        </ol>
      )}
    </form>
  );
}
