"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { extractBrief } from "@/lib/ai";
import { MAX_AGENT_INPUT, MIN_AGENT_INPUT } from "@/lib/ai/brief";
import { isGibberish, sanitizeRequest } from "@/lib/ai/guard";
import { hasProductSignal } from "@/lib/ai/offline";
import { requireBuyer } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { AGENT_RUNS_PER_HOUR, agentRunsLastHour, briefIsComplete, briefToRfqValues, matchSuppliers, missingAnswers, readProposal, type AgentProposal } from "@/lib/services/agent";
import { writeRfq } from "@/lib/services/rfq-write";
import type { FormState } from "@/lib/validations/form";
import { COUNTRY_CODES } from "@/lib/catalog/regions";
import { UNITS } from "@/lib/catalog/options";
import { MAX_INVITED_SUPPLIERS, rfqSchema } from "@/lib/validations/rfq";

/*
 * Sourcing Agent, human in the loop:
 *
 *   1. startAgentRun   buyer text ──▶ brief (Gemini, Claude, Grok or offline) ──▶ matches (DB) ──▶ AgentRun   [nothing sent]
 *   2. approveAgentRun buyer ticks suppliers + clicks approve ──▶ RFQ (origin AGENT) + invites
 *
 * Step 2 is the only path from an agent run to a supplier's inbox.
 */
export async function startAgentRun(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireBuyer();
  const buyerId = user.buyerProfile.id;
  const input = String(formData.get("request") ?? "").trim();
  const values = { request: input };

  if (input.length < MIN_AGENT_INPUT) return { ok: false, errors: { request: ["agentTooShort"] }, values };
  if (input.length > MAX_AGENT_INPUT) return { ok: false, errors: { request: ["tooLong"] }, values };

  // Guard first: noise is turned away here without a model call.
  const { text, removed } = sanitizeRequest(input);
  if (isGibberish(text, hasProductSignal(text))) return { ok: false, formError: "reject_gibberish", values };

  // Record the attempt before calling the model, so parallel submits cannot slip past the hourly limit.
  const attempt = await db.agentRun.create({ data: { buyerId, input, provider: "pending", proposal: {} }, select: { id: true } });
  if ((await agentRunsLastHour(buyerId)) > AGENT_RUNS_PER_HOUR) {
    await db.agentRun.delete({ where: { id: attempt.id } });
    return { ok: false, formError: "agentRateLimited", values };
  }

  const [buyer, locale] = await Promise.all([db.buyerProfile.findUniqueOrThrow({ where: { id: buyerId }, select: { country: true } }), getLocale()]);
  const result = await extractBrief(text, { buyerCountry: buyer.country, locale, today: new Date() });
  const { intent } = result.brief;
  if (intent !== "sourcing") {
    await db.agentRun.update({ where: { id: attempt.id }, data: { provider: result.provider, proposal: { version: 0, rejected: intent } } });
    return { ok: false, formError: `reject_${intent}`, values };
  }
  const matches = await matchSuppliers(result.brief, buyerId);

  const proposal: AgentProposal = {
    version: 1,
    brief: result.brief,
    matches,
    model: result.model,
    removed,
    ...(result.fallbackReason ? { fallbackReason: result.fallbackReason } : {}),
    ...(result.fallbackStatus ? { fallbackStatus: result.fallbackStatus } : {}),
  };
  await db.agentRun.update({ where: { id: attempt.id }, data: { provider: result.provider, proposal } });

  revalidatePath("/buyer/agent");
  redirect({ href: `/buyer/agent/${attempt.id}`, locale });
  return { ok: true };
}

/** The question card: fills the gaps in the brief from the buyer's own answers (no model call). */
export async function answerAgentQuestions(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireBuyer();
  const buyerId = user.buyerProfile.id;
  const runId = String(formData.get("runId") ?? "");
  const run = await db.agentRun.findFirst({ where: { id: runId, buyerId }, select: { id: true, proposal: true, approvedRfqId: true } });
  const proposal = run && readProposal(run.proposal);
  if (!run || !proposal) return { ok: false, formError: "notFound" };
  if (run.approvedRfqId) return { ok: false, formError: "agentAlreadyApproved" };

  const field = (name: string) => String(formData.get(name) ?? "").trim();
  const brief = { ...proposal.brief };
  let deliveryFlexible = proposal.deliveryFlexible;

  for (const missing of missingAnswers(proposal)) {
    if (missing === "quantity") {
      const quantity = Number(field("quantity"));
      const unit = UNITS.find((u) => u === field("unit"));
      if (!Number.isInteger(quantity) || quantity <= 0 || quantity >= 1e9 || !unit) return { ok: false, formError: "answerAll" };
      Object.assign(brief, { quantity, unit });
    } else if (missing === "destination") {
      const country = COUNTRY_CODES.find((c) => c === field("destinationCountry"));
      if (!country) return { ok: false, formError: "answerAll" };
      brief.destinationCountry = country;
    } else {
      const choice = field("delivery");
      const days = ({ "1m": 30, "3m": 90, "6m": 180 } as Record<string, number>)[choice];
      const date = field("deliveryDate");
      if (choice === "flexible") deliveryFlexible = true;
      else if (days) brief.deliveryDate = new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
      else if (choice === "date" && /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= new Date().toISOString().slice(0, 10)) brief.deliveryDate = date;
      else return { ok: false, formError: "answerAll" };
    }
  }

  brief.openQuestions = [];
  const next: AgentProposal = { ...proposal, brief, deliveryFlexible, matches: await matchSuppliers(brief, buyerId) };
  await db.agentRun.update({ where: { id: run.id }, data: { proposal: next } });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function approveAgentRun(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireBuyer();
  const buyerId = user.buyerProfile.id;
  const runId = String(formData.get("runId") ?? "");
  const supplierIds = formData.getAll("supplierIds").map(String).slice(0, MAX_INVITED_SUPPLIERS);

  const run = await db.agentRun.findFirst({ where: { id: runId, buyerId }, select: { id: true, proposal: true, approvedRfqId: true } });
  const proposal = run && readProposal(run.proposal);
  if (!run || !proposal) return { ok: false, formError: "notFound" };
  if (run.approvedRfqId) return { ok: false, formError: "agentAlreadyApproved" };
  if (supplierIds.length === 0) return { ok: false, errors: { supplierIds: ["pickSupplier"] }, formError: "fixErrors" };
  // Only suppliers the agent proposed can be invited from this screen.
  const proposed = new Set(proposal.matches.map((m) => m.supplierId));
  if (supplierIds.some((id) => !proposed.has(id))) return { ok: false, formError: "fixErrors" };

  const buyer = await db.buyerProfile.findUniqueOrThrow({ where: { id: buyerId }, select: { country: true } });
  if (missingAnswers(proposal).length || !briefIsComplete(proposal.brief, buyer.country)) return { ok: false, formError: "agentIncomplete" };
  const parsed = rfqSchema.safeParse({ ...briefToRfqValues(proposal.brief, buyer.country, supplierIds), intent: "submit" });
  // A brief with gaps (e.g. no quantity) cannot be sent as is; the buyer completes it in the RFQ form.
  if (!parsed.success) return { ok: false, formError: "agentIncomplete" };

  const result = await writeRfq({ buyerId, rfqId: null, input: parsed.data, agentRunId: run.id });
  if (!result.ok) return { ok: false, errors: result.errors, formError: result.formError };

  revalidatePath("/", "layout");
  redirect({ href: `/buyer/rfqs/${result.id}?notice=submitted`, locale: await getLocale() });
  return { ok: true };
}
