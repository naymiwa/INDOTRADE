import { Bot, Check, Send, User } from "lucide-react";

type Props = {
  label: string;
  prompt: string;
  fields: { label: string; value: string }[];
  matches: string;
  suppliers: string[];
  approve: string;
  waiting: string;
};

/**
 * Illustration of the agent's human-in-the-loop flow (static, not live data).
 * The real agent lives in the buyer workspace.
 */
export function AgentPreview({ label, prompt, fields, matches, suppliers, approve, waiting }: Props) {
  return (
    <figure className="relative" aria-label={label}>
      <div aria-hidden className="absolute -inset-3 rounded-[40px] md:-inset-6 bg-[radial-gradient(circle_at_30%_20%,#ABC27055,transparent_60%),radial-gradient(circle_at_80%_90%,#FDA76955,transparent_55%)]" />
      <div className="relative space-y-3 rounded-[28px] border border-line bg-surface p-4 shadow-[0_24px_60px_rgb(71_60_51/0.14)] md:p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sun-200 text-bark-800">
            <User className="size-4" aria-hidden />
          </span>
          <p className="rounded-2xl rounded-tl-sm bg-surface-2 px-4 py-3 text-[15px] text-ink">{prompt}</p>
        </div>

        <div className="flex items-start gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-bark-800 text-sun-300">
            <Bot className="size-4" aria-hidden />
          </span>
          <div className="min-w-0 flex-1 space-y-3 rounded-2xl rounded-tl-sm border border-line p-4">
            <dl className="flex flex-wrap gap-2">
              {fields.map((f) => (
                <div key={f.label} className="rounded-lg bg-sage-50 px-2.5 py-1 text-[13px]">
                  <dt className="inline text-sage-800">{f.label}: </dt>
                  <dd className="inline font-medium text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div>
              <p className="text-[13px] font-medium text-muted">{matches}</p>
              <ul className="mt-2 space-y-1.5">
                {suppliers.map((s) => (
                  <li key={s} className="flex items-center gap-2 text-sm text-ink">
                    <Check className="size-4 text-sage-700" aria-hidden /> {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sun-100 px-4 py-3">
          <span className="text-[13px] font-medium text-bark-800">{waiting}</span>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-bark-800 px-3 py-2 text-[13px] font-semibold text-white">
            <Send className="size-3.5" aria-hidden /> {approve}
          </span>
        </div>
      </div>
    </figure>
  );
}
