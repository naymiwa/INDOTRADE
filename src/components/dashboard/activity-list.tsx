import { FileText, Inbox, MessageSquare, Send } from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { ActivityItem } from "@/lib/services/dashboard";
import { formatDate } from "@/lib/utils/format";

const ICON = { quote: FileText, rfq: Send, invite: Inbox, message: MessageSquare };

/** `describe` turns an item into a sentence; `hrefFor` decides where it links. */
export function ActivityList({ items, describe, hrefFor }: { items: ActivityItem[]; describe: (i: ActivityItem) => string; hrefFor: (i: ActivityItem) => string }) {
  const locale = useLocale();
  return (
    <ol className="space-y-4">
      {items.map((item, idx) => {
        const Icon = ICON[item.kind];
        return (
          <li key={idx} className="flex gap-3">
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-surface-2 text-bark-700">
              <Icon className="size-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <Link href={hrefFor(item)} className="line-clamp-2 text-sm leading-snug text-ink hover:underline">
                {describe(item)}
              </Link>
              <p className="text-xs text-muted">
                <time dateTime={item.at.toISOString()}>{formatDate(item.at, locale, { dateStyle: "medium", timeStyle: "short" })}</time>
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
