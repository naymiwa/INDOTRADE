"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { extractBrief } from "@/lib/ai";
import { MAX_AGENT_INPUT, MIN_AGENT_INPUT } from "@/lib/ai/brief";
import { requireBuyer } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { AGENT_RUNS_PER_HOUR, agentRunsLastHour, briefIsComplete, briefToRfqValues, matchSuppliers, readProposal, type AgentProposal } from "@/lib/services/agent";
import { writeRfq } from "@/lib/services/rfq-write";
import type { FormState } from "@/lib/validations/form";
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
  if ((await agentRunsLastHour(buyerId)) >= AGENT_RUNS_PER_HOUR) return { ok: false, formError: "agentRateLimited", values };

  const [buyer, locale] = await Promise.all([db.buyerProfile.findUniqueOrThrow({ where: { id: buyerId }, select: { country: true } }), getLocale()]);
  const result = await extractBrief(input, { buyerCountry: buyer.country, locale, today: new Date() });
  const matches = await matchSuppliers(result.brief, buyerId);

  const proposal: AgentProposal = { version: 1, brief: result.brief, matches, model: result.model, ...(result.fallbackReason ? { fallbackReason: result.fallbackReason } : {}), ...(result.fallbackStatus ? { fallbackStatus: result.fallbackStatus } : {}) };
  const run = await db.agentRun.create({ data: { buyerId, input, provider: result.provider, proposal }, select: { id: true } });

  revalidatePath("/buyer/agent");
  redirect({ href: `/buyer/agent/${run.id}`, locale });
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
  if (!briefIsComplete(proposal.brief, buyer.country)) return { ok: false, formError: "agentIncomplete" };
  const parsed = rfqSchema.safeParse({ ...briefToRfqValues(proposal.brief, buyer.country, supplierIds), intent: "submit" });
  // A brief with gaps (e.g. no quantity) cannot be sent as is; the buyer completes it in the RFQ form.
  if (!parsed.success) return { ok: false, formError: "agentIncomplete" };

  const result = await writeRfq({ buyerId, rfqId: null, input: parsed.data, agentRunId: run.id });
  if (!result.ok) return { ok: false, errors: result.errors, formError: result.formError };

  revalidatePath("/", "layout");
  redirect({ href: `/buyer/rfqs/${result.id}?notice=submitted`, locale: await getLocale() });
  return { ok: true };
}
