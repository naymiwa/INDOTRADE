import { z } from "zod";
import { oneOf } from "./form";

export const REVIEW_STATUSES = ["UPLOADED", "REVIEWED", "VERIFIED", "REJECTED"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const REVIEW_DECISIONS = ["REVIEWED", "VERIFIED", "REJECTED"] as const;

/** "Verified" must name its source and "rejected" its reason, so no label stands without an explanation. */
export const reviewSchema = z
  .object({
    documentId: z.string().min(1),
    decision: oneOf(REVIEW_DECISIONS),
    note: z.string().trim().max(300, { error: "tooLong" }).default(""),
  })
  .superRefine((v, ctx) => {
    if (v.decision !== "REVIEWED" && v.note.length < 10) ctx.addIssue({ code: "custom", path: ["note"], message: "reviewNoteShort" });
  });
