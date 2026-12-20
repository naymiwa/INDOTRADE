import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

type Tone = "neutral" | "info" | "sun" | "clay" | "success" | "outline" | "error" | "sage";

const RFQ_TONE: Record<string, Tone> = {
  DRAFT: "neutral", OPEN: "info", RESPONSES_RECEIVED: "sun", UNDER_REVIEW: "clay", ACCEPTED: "success", CLOSED: "outline",
};
const QUOTE_TONE: Record<string, Tone> = {
  SUBMITTED: "info", SHORTLISTED: "sun", ACCEPTED: "success", DECLINED: "error", WITHDRAWN: "outline",
};
const INVITE_TONE: Record<string, Tone> = { PENDING: "sun", ACCEPTED: "sage", DECLINED: "outline" };

export function RfqStatusBadge({ status }: { status: string }) {
  const t = useTranslations("RfqStatus");
  return <Badge tone={RFQ_TONE[status] ?? "neutral"}>{t(status as "OPEN")}</Badge>;
}

export function QuotationStatusBadge({ status }: { status: string }) {
  const t = useTranslations("QuotationStatus");
  return <Badge tone={QUOTE_TONE[status] ?? "neutral"}>{t(status as "SUBMITTED")}</Badge>;
}

export function InviteStatusBadge({ status }: { status: string }) {
  const t = useTranslations("InviteStatus");
  return <Badge tone={INVITE_TONE[status] ?? "neutral"}>{t(status as "PENDING")}</Badge>;
}
