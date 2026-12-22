import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import type { SourcingBrief } from "@/lib/ai/brief";
import type { RemovedKind } from "@/lib/ai/guard";
import { countryName } from "@/lib/catalog/regions";
import { db } from "@/lib/db";
import { rfqSchema } from "@/lib/validations/rfq";
import { certificationEvidence, type EvidenceLevel } from "./evidence";
import { visibleDocumentsWhere } from "./suppliers";

/*
 * Sourcing Agent — the deterministic half.
 *
 *   SourcingBrief ──▶ candidate query (published suppliers only)
 *                 ──▶ reasons + gaps per supplier, each tied to a real field or document
 *                 ──▶ ranked list, stored on AgentRun.proposal
 *
 * There is no score. Ranking only orders suppliers; what the buyer sees is the
 * list of reasons and gaps, so every claim can be checked on the profile.
 */

export const MAX_MATCHES = 6;
export const MAX_PRESELECTED = 5;
export const AGENT_RUNS_PER_HOUR = 15;

const GENERIC_TERMS = new Set(["organic", "organik", "natural", "premium", "quality", "grade", "fresh", "pure", "high", "best", "export", "halal", "certified", "specialty", "products", "product"]);

export type MatchReason =
  | { code: "product"; product: string }
  | { code: "category" }
  | { code: "cert"; cert: string; level: EvidenceLevel }
  | { code: "moqFits"; moq: number; unit: string }
  | { code: "capacity"; amount: number; unit: string }
  | { code: "exportsTo"; country: string }
  | { code: "saved" };

export type MatchGap = { code: "certMissing"; cert: string } | { code: "moqAbove"; moq: number; unit: string } | { code: "noProduct" };

export type SupplierMatch = { supplierId: string; reasons: MatchReason[]; gaps: MatchGap[]; preselected: boolean };

export type AgentProposal = {
  version: 1;
  brief: SourcingBrief;
  matches: SupplierMatch[];
  model: string | null;
  fallbackReason?: "error" | "refusal" | "unparsed";
  fallbackStatus?: number;
  /** What the input guard cut out before reading the request. */
  removed?: RemovedKind[];
  /** The buyer answered "flexible" for the delivery date. */
  deliveryFlexible?: boolean;
};

/** Details the buyer must give on the question card before suppliers are shown. */
export function missingAnswers(p: Pick<AgentProposal, "brief" | "deliveryFlexible">) {
  const b = p.brief;
  const missing: ("quantity" | "destination" | "delivery")[] = [];
  if (!b.quantity || !b.unit) missing.push("quantity");
  if (!b.destinationCountry) missing.push("destination");
  if (!b.deliveryDate && !p.deliveryFlexible) missing.push("delivery");
  return missing;
}

const toKg = (n: number, unit: string) => (unit === "ton" ? n * 1000 : unit === "kg" ? n : null);

/** Compare two amounts when the units allow it (same unit, or kg ↔ ton). */
function compare(a: number, aUnit: string, b: number, bUnit: string): number | null {
  if (aUnit === bUnit) return a - b;
  const ak = toKg(a, aUnit);
  const bk = toKg(b, bUnit);
  return ak !== null && bk !== null ? ak - bk : null;
}

export async function matchSuppliers(brief: SourcingBrief, buyerId: string): Promise<SupplierMatch[]> {
  // Words that describe quality or certification say nothing about *what* the product is.
  const terms = brief.searchTerms.filter((t) => !GENERIC_TERMS.has(t)).slice(0, 6);
  const primary = terms[0];
  // A product counts when its name has any term, or its description has the main one.
  const termMatch: Prisma.ProductWhereInput[] = [
    ...terms.map((t) => ({ name: { contains: t, mode: "insensitive" as const } })),
    ...(primary ? [{ description: { contains: primary, mode: "insensitive" as const } }] : []),
  ];

  const rows = await db.supplierProfile.findMany({
    where: {
      status: "PUBLISHED",
      OR: [
        { categories: { some: { slug: brief.category } } },
        ...(termMatch.length ? [{ products: { some: { status: "PUBLISHED" as const, OR: termMatch } } }] : []),
      ],
    },
    select: {
      id: true,
      companyName: true,
      monthlyCapacity: true,
      capacityUnit: true,
      declaredCertifications: true,
      exportMarkets: true,
      categories: { select: { slug: true } },
      products: {
        where: { status: "PUBLISHED" },
        select: { name: true, description: true, moq: true, moqUnit: true, monthlyCapacity: true, capacityUnit: true },
      },
      documents: { where: visibleDocumentsWhere(), select: { id: true, certification: true, reviewStatus: true, expiryDate: true } },
      savedBy: { where: { buyerId }, select: { id: true } },
    },
  });

  const destination = brief.destinationCountry ? countryName(brief.destinationCountry, "en").toLowerCase() : null;

  const scored = rows.map((s) => {
    const reasons: MatchReason[] = [];
    const gaps: MatchGap[] = [];

    const inName = (p: { name: string }) => terms.some((t) => p.name.toLowerCase().includes(t));
    const hit = (p: { name: string; description: string }) => inName(p) || (!!primary && p.description.toLowerCase().includes(primary));
    const products = s.products.filter(hit).sort((a, b) => Number(inName(b)) - Number(inName(a)));
    const product = products[0];
    const inCategory = s.categories.some((c) => c.slug === brief.category);

    if (product) reasons.push({ code: "product", product: product.name });
    else if (inCategory) reasons.push({ code: "category" });
    if (!product) gaps.push({ code: "noProduct" });

    const evidence = certificationEvidence(s.declaredCertifications, s.documents);
    let missingCerts = 0;
    for (const cert of brief.requiredCertifications) {
      const e = evidence.find((x) => x.key === cert);
      if (e && e.level !== "rejected" && !e.expired) reasons.push({ code: "cert", cert, level: e.level });
      else {
        gaps.push({ code: "certMissing", cert });
        missingCerts++;
      }
    }

    if (product && brief.quantity && brief.unit) {
      const diff = compare(product.moq, product.moqUnit, brief.quantity, brief.unit);
      if (diff !== null && diff <= 0) reasons.push({ code: "moqFits", moq: product.moq, unit: product.moqUnit });
      if (diff !== null && diff > 0) gaps.push({ code: "moqAbove", moq: product.moq, unit: product.moqUnit });
    }
    const capacity = product?.monthlyCapacity && product.capacityUnit ? { amount: product.monthlyCapacity, unit: product.capacityUnit } : s.monthlyCapacity && s.capacityUnit ? { amount: s.monthlyCapacity, unit: s.capacityUnit } : null;
    if (capacity) reasons.push({ code: "capacity", ...capacity });
    if (destination && s.exportMarkets.some((m) => m.toLowerCase() === destination)) reasons.push({ code: "exportsTo", country: brief.destinationCountry! });
    if (s.savedBy.length) reasons.push({ code: "saved" });

    const covered = reasons.filter((r) => r.code === "cert").length;
    // Ordering only: product match first, then fewest missing certifications, then most backed claims.
    const rank = [product ? 1 : 0, -missingCerts, covered, inCategory ? 1 : 0, s.savedBy.length ? 1 : 0];
    return { supplierId: s.id, name: s.companyName, reasons, gaps, rank, missingCerts, product: !!product, inCategory };
  });

  scored.sort((a, b) => {
    for (let i = 0; i < a.rank.length; i++) if (a.rank[i] !== b.rank[i]) return b.rank[i] - a.rank[i];
    return a.name.localeCompare(b.name);
  });

  let picked = 0;
  return scored
    .filter((s) => s.product || s.inCategory)
    .slice(0, MAX_MATCHES)
    .map((s) => {
      const preselected = s.product && s.missingCerts === 0 && picked < MAX_PRESELECTED;
      if (preselected) picked++;
      return { supplierId: s.supplierId, reasons: s.reasons, gaps: s.gaps, preselected };
    });
}

export function readProposal(json: Prisma.JsonValue): AgentProposal | null {
  const p = json as AgentProposal | null;
  return p && p.version === 1 && p.brief ? p : null;
}

export async function listAgentRuns(buyerId: string, take = 8) {
  const runs = await db.agentRun.findMany({
    where: { buyerId },
    orderBy: { createdAt: "desc" },
    // Rejected attempts are stored for the rate limit but not listed.
    take: take + AGENT_RUNS_PER_HOUR * 2,
    select: { id: true, input: true, provider: true, proposal: true, approvedRfqId: true, createdAt: true },
  });
  const shown = runs.filter((r) => readProposal(r.proposal)).slice(0, take);
  const rfqIds = shown.flatMap((r) => (r.approvedRfqId ? [r.approvedRfqId] : []));
  const rfqs = rfqIds.length ? await db.rfq.findMany({ where: { id: { in: rfqIds }, buyerId }, select: { id: true, status: true } }) : [];
  const status = new Map(rfqs.map((r) => [r.id, r.status]));
  return shown.map(({ proposal, ...r }) => {
    const p = readProposal(proposal);
    return { ...r, title: p?.brief.title ?? r.input.slice(0, 80), matchCount: p?.matches.length ?? 0, rfqStatus: r.approvedRfqId ? (status.get(r.approvedRfqId) ?? null) : null };
  });
}

/** One run with its proposal and the current state of every matched supplier. */
export async function getAgentRun(buyerId: string, runId: string) {
  const run = await db.agentRun.findFirst({ where: { id: runId, buyerId } });
  if (!run) return null;
  const proposal = readProposal(run.proposal);
  if (!proposal) return null;

  const ids = proposal.matches.map((m) => m.supplierId);
  const [suppliers, rfq] = await Promise.all([
    db.supplierProfile.findMany({
      where: { id: { in: ids }, status: "PUBLISHED" },
      select: { id: true, slug: true, companyName: true, province: true, logoFileId: true, isDemo: true, businessType: true },
    }),
    run.approvedRfqId ? db.rfq.findFirst({ where: { id: run.approvedRfqId, buyerId }, select: { id: true, status: true, title: true } }) : null,
  ]);
  const byId = new Map(suppliers.map((s) => [s.id, s]));
  // A supplier that unpublished since the run simply drops out of the list.
  const matches = proposal.matches.flatMap((m) => {
    const supplier = byId.get(m.supplierId);
    return supplier ? [{ ...m, supplier }] : [];
  });
  return { run, proposal, matches, rfq };
}

export async function agentRunsLastHour(buyerId: string) {
  return db.agentRun.count({ where: { buyerId, createdAt: { gte: new Date(Date.now() - 3600_000) } } });
}

/** Brief → the string values the RFQ form and rfqSchema expect. Missing fields stay empty for the buyer to fill. */
export function briefToRfqValues(brief: SourcingBrief, buyerCountry: string, supplierIds: string[]) {
  return {
    category: brief.category,
    title: brief.title,
    productName: brief.productName,
    specifications: brief.specifications,
    quantity: brief.quantity ? String(brief.quantity) : "",
    unit: brief.unit ?? "kg",
    destinationCountry: brief.destinationCountry ?? buyerCountry,
    deliveryDate: brief.deliveryDate ?? "",
    packaging: brief.packaging ?? "",
    requiredCertifications: brief.requiredCertifications as string[],
    notes: brief.notes ?? "",
    visibility: "INVITED" as const,
    supplierIds,
  };
}

/** A brief can be sent as is only when every required RFQ field came from the buyer (destination included). */
export function briefIsComplete(brief: SourcingBrief, buyerCountry: string) {
  return !!brief.destinationCountry && rfqSchema.safeParse({ ...briefToRfqValues(brief, buyerCountry, ["x"]), intent: "submit" }).success;
}
