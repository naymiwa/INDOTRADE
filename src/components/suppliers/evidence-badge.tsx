import { BadgeCheck, FileCheck2, FileText, FileX2, MessageSquareQuote, CircleHelp } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { EvidenceLevel } from "@/lib/services/evidence";

type Level = EvidenceLevel | "missing";

const config = {
  declared: { tone: "outline", Icon: MessageSquareQuote },
  uploaded: { tone: "info", Icon: FileText },
  reviewed: { tone: "sage", Icon: FileCheck2 },
  verified: { tone: "success", Icon: BadgeCheck },
  rejected: { tone: "error", Icon: FileX2 },
  missing: { tone: "warning", Icon: CircleHelp },
} as const;

/** The single visual vocabulary for "how sure are we about this claim?". */
export function EvidenceBadge({ level, className }: { level: Level; className?: string }) {
  const t = useTranslations("Evidence");
  const { tone, Icon } = config[level];
  return (
    <Badge tone={tone} className={className} title={t(`${level}Help`)}>
      <Icon aria-hidden />
      {t(level)}
    </Badge>
  );
}

export function EvidenceLegend() {
  const t = useTranslations("Evidence");
  const levels: Level[] = ["declared", "uploaded", "reviewed", "verified", "missing"];
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {levels.map((level) => (
        <div key={level} className="rounded-xl border border-line bg-surface p-4">
          <dt>
            <EvidenceBadge level={level} />
          </dt>
          <dd className="mt-2 text-[13px] leading-relaxed text-muted">{t(`${level}Help`)}</dd>
        </div>
      ))}
    </dl>
  );
}
