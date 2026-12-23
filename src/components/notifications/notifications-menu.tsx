"use client";

/*
 * Header bell: opens the notifications dropdown (no separate page). Content
 * is loaded from the server each time the panel opens; actions update the
 * local state optimistically and the badge follows. Two tabs: Inbox and
 * Archived, matching the popover pattern from the design reference.
 */
import { Archive, ArchiveRestore, Bell, CheckCircle2, FileText, Inbox, XCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import {
  getNotifications,
  markAllNotificationsReadAction,
  markNotificationReadAction,
  setNotificationArchivedAction,
} from "@/actions/notifications";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link } from "@/i18n/navigation";
import type { NotificationItem } from "@/lib/services/notifications";
import { cn } from "@/lib/utils/cn";

const KIND_ICONS = {
  quote_received: FileText,
  invite_received: Inbox,
  invite_declined: XCircle,
  quote_shortlisted: CheckCircle2,
  quote_accepted: CheckCircle2,
  quote_declined: XCircle,
} as const;

/** Relative time for notification rows, resolved outside the component render. */
function formatRelative(date: Date, locale: string, justNow: string) {
  const minutes = Math.floor((Date.now() - date.getTime()) / 60_000);
  if (minutes < 1) return justNow;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  if (minutes < 60) return rtf.format(-minutes, "minute");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return rtf.format(-hours, "hour");
  const days = Math.floor(hours / 24);
  if (days < 30) return rtf.format(-days, "day");
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date);
}

export function NotificationBellMenu({ initialUnread }: { initialUnread: number }) {
  const t = useTranslations("Notifications");
  const locale = useLocale();
  const [unread, setUnread] = useState(initialUnread);
  const [tab, setTab] = useState<"inbox" | "archived">("inbox");
  const [data, setData] = useState<{ inbox: NotificationItem[]; archived: NotificationItem[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [, startTransition] = useTransition();

  function load() {
    setLoading(true);
    getNotifications()
      .then((d) => {
        setData({ inbox: d.inbox, archived: d.archived });
        setUnread(d.unreadCount);
      })
      .finally(() => setLoading(false));
  }

  function markAllRead() {
    startTransition(() => markAllNotificationsReadAction());
    if (data) setData({ ...data, inbox: data.inbox.map((n) => ({ ...n, read: true })) });
    setUnread(0);
  }

  function openItem(item: NotificationItem) {
    if (item.read) return;
    setUnread((u) => Math.max(0, u - 1));
    if (data) setData({ ...data, inbox: data.inbox.map((n) => (n.id === item.id ? { ...n, read: true } : n)) });
    startTransition(() => markNotificationReadAction(item.id));
  }

  function archiveItem(item: NotificationItem, archived: boolean) {
    if (data) {
      setData(
        archived
          ? { inbox: data.inbox.filter((n) => n.id !== item.id), archived: [{ ...item, read: true }, ...data.archived] }
          : { inbox: [item, ...data.inbox], archived: data.archived.filter((n) => n.id !== item.id) },
      );
    }
    startTransition(() => setNotificationArchivedAction(item.id, archived));
  }

  function relative(date: Date) {
    return formatRelative(date, locale, t("justNow"));
  }

  const items = tab === "inbox" ? (data?.inbox ?? []) : (data?.archived ?? []);

  return (
    <DropdownMenu onOpenChange={(open) => open && load()}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("title")}
          className="relative grid size-9 place-items-center rounded-[10px] transition-colors hover:bg-surface-2"
        >
          <Bell className="size-[18px] text-bark-700" aria-hidden />
          {unread > 0 && (
            <span className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-sun-400 px-1 text-[10px] font-bold leading-4 text-bark-900">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <p className="text-sm font-semibold">{t("title")}</p>
          <button type="button" onClick={markAllRead} className="text-xs font-medium text-sage-700 hover:underline">
            {t("markAllRead")}
          </button>
        </div>
        <div className="flex gap-1 px-3 pt-2">
          {(["inbox", "archived"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors",
                tab === key ? "bg-bark-800 text-white" : "text-muted hover:bg-surface-2 hover:text-ink",
              )}
            >
              {t(key)}
              {key === "inbox" && unread > 0 && <span className="ml-1 text-[10px] opacity-75">{unread}</span>}
            </button>
          ))}
        </div>
        <div className="max-h-96 overflow-y-auto p-1.5">
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-[13px] text-muted">
              {loading ? "…" : t(tab === "inbox" ? "empty" : "emptyArchived")}
            </p>
          ) : (
            <ul>
              {items.map((item) => {
                const Icon = KIND_ICONS[item.kind] ?? Bell;
                return (
                  <li key={item.id} className="group relative flex items-start gap-2.5 rounded-lg px-2 py-2.5 hover:bg-surface-2">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-sage-50 text-sage-700">
                      <Icon className="size-3.5" aria-hidden />
                    </span>
                    <DropdownMenuItem asChild className="min-w-0 flex-1 cursor-pointer flex-col items-start gap-0.5 rounded-md p-0 focus:bg-transparent">
                      <Link href={item.href} onClick={() => openItem(item)}>
                        <p className="w-full text-[13px] leading-snug text-ink">
                          {t.rich(item.kind, {
                            actor: (chunk) => <span className="font-semibold">{chunk}</span>,
                            title: (chunk) => <span className="font-semibold">{chunk}</span>,
                          })}
                        </p>
                        <span className="text-[11px] text-muted">{relative(item.createdAt)}</span>
                      </Link>
                    </DropdownMenuItem>
                    {!item.read && tab === "inbox" && (
                      <span className="mr-4 mt-2 size-2 shrink-0 rounded-full bg-sun-400" aria-label={t("unread")} />
                    )}
                    <button
                      type="button"
                      onClick={() => archiveItem(item, tab === "inbox")}
                      aria-label={tab === "inbox" ? t("archive") : t("restore")}
                      className="absolute right-2 top-2 hidden size-6 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-ink group-hover:grid"
                    >
                      {tab === "inbox" ? <Archive className="size-3.5" aria-hidden /> : <ArchiveRestore className="size-3.5" aria-hidden />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
