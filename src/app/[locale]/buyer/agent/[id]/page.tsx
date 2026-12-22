import { Boxes, CalendarClock, Check, CircleDot, Globe2, MessageCircleQuestion, Package, ShieldCheck, Tag } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Fragment, type ReactNode } from "react";
import { AgentApprove, type ApproveMatch } from "@/components/agent/agent-approve";
import { AgentQuestions } from "@/components/agent/agent-questions";
import { AgentModeBadge } from "@/components/agent/agent-mode-badge";
import { EvidenceBadge } from "@/components/suppliers/evidence-badge";
import { Alert } from "@/components/ui/alert";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { requireBuyer } from "@/lib/auth/guards";
import { CATEGORY_SEED, categoryName } from "@/lib/catalog/categories";
import { countryName } from "@/lib/catalog/regions";
import { db } from "@/lib/db";
import { getLabel } from "@/lib/i18n/server-labels";
import { providerDisplayName } from "@/lib/ai";
import { briefIsComplete, getAgentRun, missingAnswers, type MatchGap, type MatchReason } from "@/lib/services/agent";
import { cn } from "@/lib/utils/cn";
import { formatDate, formatNumber } from "@/lib/utils/format";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Agent"))("runTitle") };
}

export default async function AgentRunPage(props: PageProps<"/[locale]/buyer/agent/[id]">) {
  const user = await requireBuyer();
  const { id } = await props.params;
  const [data, t, tc, tn, locale, unit, cert, buyer] = await Promise.all([
    getAgentRun(user.buyerProfile.id, id),
    getTranslations("Agent"),
    getTranslations("Common"),
    getTranslations("AppNav"),
    getLocale(),
    getLabel("Units"),
    getLabel("Certification"),
    db.buyerProfile.findUniqueOrThrow({ where: { id: user.buyerProfile.id }, select: { country: true } }),
  ]);
  if (!data) notFound();
  const { run, proposal, matches, rfq } = data;
  const { brief } = proposal;
  const live = run.provider !== "offline";
  const providerName = providerDisplayName(run.provider);
  const model = proposal.model ?? providerName;

  // Same check the approve action runs, so the button state never lies.
  const complete = briefIsComplete(brief, buyer.country);
  const questions = rfq ? [] : missingAnswers(proposal);
  const notes = [
    proposal.removed?.includes("code") ? t("removedCode") : null,
    proposal.removed?.includes("link") ? t("removedLink") : null,
    brief.ignoredText ? t("ignored", { text: brief.ignoredText }) : null,
    brief.extraProducts?.length ? t("extraProducts", { products: brief.extraProducts.join(", ") }) : null,
  ].filter(Boolean);
  const category = CATEGORY_SEED.find((c) => c.slug === brief.category);

  const reasonText = (r: MatchReason): ReactNode => {
    switch (r.code) {
      case "product":
        return t("r_product", { product: r.product });
      case "category":
        return t("r_category");
      case "cert":
        return (
          <>
            {cert(r.cert)} <EvidenceBadge level={r.level} className="ml-0.5 px-1 py-0 text-[10px] leading-4" />
          </>
        );
      case "moqFits":
        return t("r_moqFits", { moq: formatNumber(r.moq, locale), unit: unit(r.unit) });
      case "capacity":
        return t("r_capacity", { amount: formatNumber(r.amount, locale), unit: unit(r.unit) });
      case "exportsTo":
        return t("r_exportsTo", { country: countryName(r.country, locale) });
      case "saved":
        return t("r_saved");
    }
  };
  const gapText = (g: MatchGap): ReactNode =>
    g.code === "certMissing" ? t("g_certMissing", { cert: cert(g.cert) }) : g.code === "moqAbove" ? t("g_moqAbove", { moq: formatNumber(g.moq, locale), unit: unit(g.unit) }) : t("g_noProduct");

  const approveMatches: ApproveMatch[] = matches.map((m) => ({
    supplierId: m.supplierId,
    preselected: m.preselected,
    supplier: m.supplier,
    reasons: m.reasons.map((r, i) => <Fragment key={i}>{reasonText(r)}</Fragment>),
    gaps: m.gaps.map((g, i) => <Fragment key={i}>{gapText(g)}</Fragment>),
  }));

  const fields: { icon: typeof Package; label: string; value: ReactNode; missing?: boolean; hint?: string }[] = [
    { icon: Package, label: t("fProduct"), value: brief.productName },
    { icon: Tag, label: t("fCategory"), value: category ? categoryName(category, locale) : brief.category },
    { icon: Boxes, label: t("fQuantity"), value: brief.quantity && brief.unit ? `${formatNumber(brief.quantity, locale)} ${unit(brief.unit)}` : t("notStated"), missing: !brief.quantity || !brief.unit },
    {
      icon: Globe2,
      label: t("fDestination"),
      value: countryName(brief.destinationCountry ?? buyer.country, locale),
      missing: !brief.destinationCountry,
      hint: brief.destinationCountry ? undefined : t("destinationAssumed"),
    },
    { icon: CalendarClock, label: t("fDelivery"), value: brief.deliveryDate ? formatDate(new Date(`${brief.deliveryDate}T00:00:00Z`), locale) : t("notStated"), missing: !brief.deliveryDate },
    { icon: ShieldCheck, label: t("fCerts"), value: brief.requiredCertifications.length ? brief.requiredCertifications.map((c) => cert(c)).join(", ") : t("notStated"), missing: !brief.requiredCertifications.length },
  ];

  const stage3 = rfq ? (rfq.status === "DRAFT" ? t("tl3Draft") : t("tl3Sent")) : t("tl3");
  const timeline = [
    { label: t("tl1"), done: true },
    { label: t("tl2", { count: matches.length }), done: questions.length === 0 },
    { label: stage3, done: !!rfq },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs label={tc("breadcrumb")} items={[{ label: tn("agent"), href: "/buyer/agent" }, { label: t("runTitle") }]} />

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight md:text-[28px]">{brief.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
            <AgentModeBadge live={live} label={live ? t("byModel", { model }) : t("byOffline")} help={live ? t("modeConnectedHelp", { model }) : t("modeOfflineHelp")} />
            <span>{formatDate(run.createdAt, locale, { dateStyle: "medium", timeStyle: "short" })}</span>
          </div>
        </div>
        <Button asChild variant="outline" className="shrink-0">
          <Link href="/buyer/agent">{t("newRun")}</Link>
        </Button>
      </div>

      {/* Agent progress: the last step only completes when the buyer acts. */}
      <ol className="grid gap-2 sm:grid-cols-3">
        {timeline.map((s, i) => (
          <li key={i} className={cn("flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm", s.done ? "border-sage-200 bg-sage-50 text-sage-800" : "border-sun-300 bg-sun-100/60 font-medium text-bark-800")}>
            {s.done ? <Check className="size-4 shrink-0" aria-hidden /> : <CircleDot className="size-4 shrink-0 animate-pulse" aria-hidden />}
            {s.label}
          </li>
        ))}
      </ol>

      {proposal.fallbackReason && (
        <Alert tone="warning">
          {t(proposal.fallbackReason === "refusal" ? "fallbackRefusal" : proposal.fallbackReason === "unparsed" ? "fallbackUnparsed" : "fallbackError")}
          {proposal.fallbackStatus ? <span className="ml-1 font-mono text-xs text-muted">(HTTP {proposal.fallbackStatus})</span> : null}
        </Alert>
      )}

      {notes.length > 0 && (
        <Alert tone="warning">
          {notes.map((n) => (
            <p key={n}>{n}</p>
          ))}
        </Alert>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-4">
          <figure className="rounded-2xl rounded-tl-sm border border-line bg-surface-2 px-4 py-3">
            <figcaption className="text-xs font-medium text-muted">{t("youAsked")}</figcaption>
            <blockquote className="mt-1 whitespace-pre-line text-[15px] leading-relaxed">{run.input}</blockquote>
          </figure>

          <Card className="p-5">
            <h2 className="text-[15px] font-semibold">{t("briefTitle")}</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              {fields.map((f) => (
                <div key={f.label} className="flex gap-3">
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", f.missing ? "bg-warning-soft text-warning" : "bg-sage-50 text-sage-700")}>
                    <f.icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs text-muted">{f.label}</dt>
                    <dd className={cn("text-sm font-medium", f.missing && !f.hint && "text-muted")}>{f.value}</dd>
                    {f.hint && <dd className="text-xs text-warning">{f.hint}</dd>}
                  </div>
                </div>
              ))}
            </dl>
            {(brief.packaging || brief.specifications) && (
              <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
                {brief.packaging && (
                  <p>
                    <span className="text-muted">{t("fPackaging")}: </span>
                    {brief.packaging}
                  </p>
                )}
                <p className="line-clamp-4 whitespace-pre-line text-muted">{brief.specifications}</p>
              </div>
            )}
          </Card>

          {brief.openQuestions.length > 0 && !rfq && questions.length === 0 && (
            <Card className="p-5">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                <MessageCircleQuestion className="size-4 text-clay-700" aria-hidden /> {t("questionsTitle")}
              </h2>
              <ul className="mt-3 space-y-1.5 text-sm">
                {brief.openQuestions.map((q, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-clay-400" aria-hidden />
                    {q}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <section className="min-w-0">
          <h2 className="mb-3 text-[15px] font-semibold">{questions.length ? t("questionsTitle") : t("suppliersTitle")}</h2>
          {questions.length > 0 ? (
            <AgentQuestions runId={run.id} questions={questions} buyerCountry={buyer.country} />
          ) : rfq ? (
            <Card className="flex flex-col items-start gap-3 p-5">
              <p className="flex items-center gap-2 font-medium">
                <Check className="size-4 text-success" aria-hidden /> {t("sentTitle")}
              </p>
              <Button asChild>
                <Link href={`/buyer/rfqs/${rfq.id}`}>{t("viewRfq")}</Link>
              </Button>
            </Card>
          ) : (
            <>
              {matches.length === 0 && <p className="mb-4 rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">{t("noMatches")}</p>}
              <AgentApprove runId={run.id} matches={approveMatches} complete={complete} demoLabel={tc("demo")} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
