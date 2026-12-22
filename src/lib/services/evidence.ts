/*
 * Supplier Intelligence — deterministic part.
 * Turns raw profile + document rows into evidence labels. Nothing here is a
 * score: each label points at the exact field or document it came from.
 *
 *   declared certification ──┐
 *                            ├──▶ strongest visible document? ──▶ label
 *   document.certification ──┘
 */

export type EvidenceLevel = "declared" | "uploaded" | "reviewed" | "verified" | "rejected";

export type EvidenceDoc = {
  id: string;
  certification: string | null;
  reviewStatus: "UPLOADED" | "REVIEWED" | "VERIFIED" | "REJECTED";
  expiryDate: Date | null;
};

export type CertificationEvidence = {
  key: string;
  declared: boolean;
  level: EvidenceLevel;
  documentId?: string;
  expired: boolean;
};

const rank: Record<EvidenceDoc["reviewStatus"], number> = { REJECTED: 0, UPLOADED: 1, REVIEWED: 2, VERIFIED: 3 };

/** Review status of one document → the label buyers and suppliers see. */
export const REVIEW_LEVEL = { UPLOADED: "uploaded", REVIEWED: "reviewed", VERIFIED: "verified", REJECTED: "rejected" } as const satisfies Record<EvidenceDoc["reviewStatus"], EvidenceLevel>;

export function isExpired(date: Date | null, now = new Date()) {
  return !!date && date.getTime() < now.getTime();
}

export function certificationEvidence(declared: string[], docs: EvidenceDoc[], now = new Date()): CertificationEvidence[] {
  const keys = new Set([...declared, ...docs.map((d) => d.certification).filter((c): c is string => !!c)]);
  return [...keys].sort().map((key) => {
    const best = docs
      .filter((d) => d.certification === key)
      .sort((a, b) => rank[b.reviewStatus] - rank[a.reviewStatus])[0];
    if (!best) return { key, declared: true, level: "declared", expired: false };
    const level: EvidenceLevel =
      best.reviewStatus === "VERIFIED" ? "verified" : best.reviewStatus === "REVIEWED" ? "reviewed" : best.reviewStatus === "REJECTED" ? "rejected" : "uploaded";
    return { key, declared: declared.includes(key), level, documentId: best.id, expired: isExpired(best.expiryDate, now) };
  });
}

/** Strongest evidence on the whole profile, used for the "evidence status" chip on cards. */
export function profileEvidenceLevel(docs: EvidenceDoc[]): "none" | "uploaded" | "reviewed" | "verified" {
  const usable = docs.filter((d) => d.reviewStatus !== "REJECTED");
  if (usable.some((d) => d.reviewStatus === "VERIFIED")) return "verified";
  if (usable.some((d) => d.reviewStatus === "REVIEWED")) return "reviewed";
  if (usable.length) return "uploaded";
  return "none";
}

export type ProfileFacts = {
  yearEstablished: number | null;
  monthlyCapacity: number | null;
  facilities: string | null;
  exportMarkets: string[];
  description: string | null;
  documentCount: number;
  productCount: number;
};

/** Which buyer-relevant fields the supplier has not filled in yet. */
export function missingInformation(p: ProfileFacts) {
  const missing: ("yearEstablished" | "capacity" | "facilities" | "exportMarkets" | "description" | "documents" | "products")[] = [];
  if (!p.description) missing.push("description");
  if (!p.yearEstablished) missing.push("yearEstablished");
  if (!p.monthlyCapacity) missing.push("capacity");
  if (!p.facilities) missing.push("facilities");
  if (!p.exportMarkets.length) missing.push("exportMarkets");
  if (!p.documentCount) missing.push("documents");
  if (!p.productCount) missing.push("products");
  return missing;
}
