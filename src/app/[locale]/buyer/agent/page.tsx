import { ArrowRight, CheckCircle2, MessageSquareText, ShieldCheck, Sparkles, UsersRound, WifiOff } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { AgentComposer } from "@/components/agent/agent-composer";
import { AgentModeBadge } from "@/components/agent/agent-mode-badge";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "@/i18n/navigation";
import { activeModel, activeProvider } from "@/lib/ai";
import { requireBuyer } from "@/lib/auth/guards";
import { listAgentRuns } from "@/lib/services/agent";
import { formatDate } from "@/lib/utils/format";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Agent"))("metaTitle") };
}

export default async function AgentPage() {
  const user = await requireBuyer();
  const [t, locale, runs] = await Promise.all([getTranslations("Agent"), getLocale(), listAgentRuns(user.buyerProfile.id)]);
  const provider = activeProvider();
  const providerName = provider?.name ?? null;
  const model = activeModel() ?? providerName ?? "";

  const steps = [
    { icon: MessageSquareText, label: t("step1") },
    { icon: UsersRound, label: t("step2") },
    { icon: CheckCircle2, label: t("step3") },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        eyebrow={
          <AgentModeBadge
            live={!!provider}
            label={provider ? t("modeConnected", { provider: providerName! }) : t("modeOffline")}
            help={provider ? t("modeConnectedHelp", { model }) : t("modeOfflineHelp")}
          />
        }
      />

      <ol className="flex flex-wrap items-center gap-2 text-sm">
        {steps.map((s, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5">
              <s.icon className="size-4 text-sage-700" aria-hidden />
              {s.label}
            </span>
            {i < steps.length - 1 && <ArrowRight className="size-4 text-subtle" aria-hidden />}
          </li>
        ))}
        <li className="flex items-center gap-1.5 text-[13px] text-muted sm:ml-auto">
          <ShieldCheck className="size-4 text-sage-700" aria-hidden /> {t("safety")}
        </li>
      </ol>

      <AgentComposer />

      <section>
        <h2 className="mb-3 text-[15px] font-semibold">{t("historyTitle")}</h2>
        {runs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">{t("historyEmpty")}</p>
        ) : (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-2">
            {runs.map((r) => (
              <li key={r.id}>
                <Link href={`/buyer/agent/${r.id}`} className="group flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 transition-colors hover:border-line-strong">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-sage-50 text-sage-700">
                    {r.provider === "anthropic" ? <Sparkles className="size-4" aria-hidden /> : <WifiOff className="size-4" aria-hidden />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium group-hover:underline">{r.title}</span>
                    <span className="block text-xs text-muted">
                      {formatDate(r.createdAt, locale, { dateStyle: "medium", timeStyle: "short" })} · {t("matchesCount", { count: r.matchCount })}
                    </span>
                  </span>
                  <Badge tone={r.rfqStatus ? (r.rfqStatus === "DRAFT" ? "neutral" : "success") : "sun"} className="hidden sm:inline-flex">
                    {r.rfqStatus ? (r.rfqStatus === "DRAFT" ? t("statusDraft") : t("statusSent")) : t("statusPending")}
                  </Badge>
                  <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
