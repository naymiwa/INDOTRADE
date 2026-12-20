"use client";

import { Check, CircleAlert, PencilLine, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { approveAgentRun } from "@/actions/agent";
import { useErrorText } from "@/components/forms/use-error-text";
import { SupplierAvatar } from "@/components/suppliers/supplier-avatar";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFormSubmit } from "@/components/workspace/use-form-submit";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { MAX_INVITED_SUPPLIERS } from "@/lib/validations/rfq";

export type ApproveMatch = {
  supplierId: string;
  preselected: boolean;
  supplier: { slug: string; companyName: string; province: string; logoFileId: string | null; isDemo: boolean };
  /** Reasons and gaps, already rendered on the server (they need label lookups). */
  reasons: ReactNode[];
  gaps: ReactNode[];
};

/**
 * The human-in-the-loop step: the buyer picks which proposed suppliers receive
 * the RFQ. Nothing reaches a supplier until "Approve & send" is clicked.
 */
export function AgentApprove({ runId, matches, complete, demoLabel }: { runId: string; matches: ApproveMatch[]; complete: boolean; demoLabel: string }) {
  const t = useTranslations("Agent");
  const err = useErrorText();
  const [selected, setSelected] = useState<string[]>(() => matches.filter((m) => m.preselected).map((m) => m.supplierId));
  const { state, onSubmit, pending } = useFormSubmit(approveAgentRun);

  const toggle = (id: string) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < MAX_INVITED_SUPPLIERS ? [...cur, id] : cur));
  const editHref = `/buyer/rfqs/new?agent=${runId}${selected.length ? `&s=${selected.join(",")}` : ""}`;
  const error = err(state.errors?.supplierIds ?? state.formError);

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <input type="hidden" name="runId" value={runId} />
      {matches.length > 0 && (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
          {matches.map((m) => {
            const on = selected.includes(m.supplierId);
            return (
              <li key={m.supplierId}>
                <label
                  className={cn(
                    "flex cursor-pointer gap-3 rounded-xl border bg-surface p-3.5 transition-colors md:p-4",
                    on ? "border-sun-400 ring-1 ring-sun-400" : "border-line hover:border-line-strong",
                  )}
                >
                  <input type="checkbox" name="supplierIds" value={m.supplierId} checked={on} onChange={() => toggle(m.supplierId)} className="peer sr-only" />
                  <span
                    aria-hidden
                    className={cn(
                      "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-sun-400/70",
                      on ? "border-bark-800 bg-bark-800 text-white" : "border-line-strong bg-surface",
                    )}
                  >
                    {on && <Check className="size-3.5" />}
                  </span>
                  <SupplierAvatar name={m.supplier.companyName} logoFileId={m.supplier.logoFileId} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <Link href={`/suppliers/${m.supplier.slug}`} target="_blank" className="font-semibold hover:underline" onClick={(e) => e.stopPropagation()}>
                        {m.supplier.companyName}
                      </Link>
                      <span className="text-xs text-muted">{m.supplier.province}</span>
                      {m.supplier.isDemo && <Badge tone="demo">{demoLabel}</Badge>}
                    </span>
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      {m.reasons.map((r, i) => (
                        <span key={i} className="inline-flex items-center gap-1 rounded-md bg-sage-50 px-2 py-0.5 text-xs text-sage-800">
                          <Check className="size-3" aria-hidden />
                          {r}
                        </span>
                      ))}
                      {m.gaps.map((g, i) => (
                        <span key={i} className="inline-flex items-center gap-1 rounded-md bg-warning-soft px-2 py-0.5 text-xs text-bark-800">
                          <CircleAlert className="size-3 text-warning" aria-hidden />
                          {g}
                        </span>
                      ))}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}

      {error && <Alert tone="error">{error}</Alert>}
      {!complete && <Alert tone="warning">{t("incomplete")}</Alert>}

      <div className="sticky bottom-3 z-10 flex flex-col gap-3 rounded-2xl border border-line bg-surface/95 p-3 shadow-[var(--shadow-pop)] backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <p className="px-1 text-sm text-muted">{t("selected", { count: selected.length, max: MAX_INVITED_SUPPLIERS })}</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild variant="outline">
            <Link href={editHref}>
              <PencilLine aria-hidden /> {t("edit")}
            </Link>
          </Button>
          <Button type="submit" loading={pending} disabled={!complete || selected.length === 0}>
            {!pending && <Send aria-hidden />} {t("approve", { count: selected.length })}
          </Button>
        </div>
      </div>
    </form>
  );
}
