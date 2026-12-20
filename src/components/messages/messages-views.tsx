import { ArrowLeft, FileText, MessagesSquare } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { SupplierAvatar } from "@/components/suppliers/supplier-avatar";
import { Link } from "@/i18n/navigation";
import { countryName } from "@/lib/catalog/regions";
import { listConversations, type Party } from "@/lib/services/messages";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";

/*
 * Two-pane inbox shared by buyers and suppliers:
 *   desktop → list | thread      mobile → list OR thread
 */

type Conversations = Awaited<ReturnType<typeof listConversations>>;

export function counterpart(party: Party, c: { buyer: { companyName: string; fullName: string; country: string }; supplier: { companyName: string; logoFileId: string | null; province: string } }, locale: string) {
  return party.role === "BUYER"
    ? { name: c.supplier.companyName, sub: c.supplier.province, logoFileId: c.supplier.logoFileId }
    : { name: c.buyer.companyName, sub: `${c.buyer.fullName} · ${countryName(c.buyer.country, locale)}`, logoFileId: null };
}

export async function Inbox({
  party,
  base,
  conversations,
  activeId,
  children,
}: {
  party: Party;
  base: string;
  conversations: Conversations;
  activeId?: string;
  children?: ReactNode;
}) {
  const [t, locale] = await Promise.all([getTranslations("Messages"), getLocale()]);
  const showThread = !!children;
  return (
    <div className="space-y-4">
      <h1 className={cn("text-2xl font-semibold tracking-tight md:text-[30px]", showThread && "hidden lg:block")}>{t("title")}</h1>
      <div className="grid h-[calc(100dvh-180px)] min-h-[480px] overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] lg:grid-cols-[320px_minmax(0,1fr)]">
        <nav aria-label={t("conversations")} className={cn("min-h-0 overflow-y-auto border-line lg:border-r", showThread && "hidden lg:block")}>
          {conversations.length === 0 ? (
            <div className="grid h-full place-items-center p-6 text-center">
              <div>
                <MessagesSquare className="mx-auto size-8 text-sage-600" aria-hidden />
                <p className="mt-3 font-semibold">{t("emptyTitle")}</p>
                <p className="mt-1 text-sm text-muted">{party.role === "BUYER" ? t("emptyBuyer") : t("emptySupplier")}</p>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {conversations.map((c) => {
                const who = counterpart(party, c, locale);
                const mine = c.last?.senderId === party.userId;
                return (
                  <li key={c.id}>
                    <Link
                      href={`${base}/${c.id}`}
                      aria-current={c.id === activeId ? "page" : undefined}
                      className={cn("flex gap-3 px-4 py-3.5 transition-colors hover:bg-surface-2", c.id === activeId && "bg-sage-50")}
                    >
                      <SupplierAvatar name={who.name} logoFileId={who.logoFileId} className="size-10 text-xs" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className={cn("truncate text-sm", c.unread ? "font-bold" : "font-semibold")}>{who.name}</p>
                          {c.last && <time className="shrink-0 text-[11px] text-muted">{formatDate(c.last.createdAt, locale, { day: "numeric", month: "short" })}</time>}
                        </div>
                        {c.rfq && (
                          <p className="flex items-center gap-1 truncate text-[12px] text-sage-700">
                            <FileText className="size-3 shrink-0" aria-hidden /> {c.rfq.title}
                          </p>
                        )}
                        <div className="mt-0.5 flex items-center gap-2">
                          <p className={cn("min-w-0 flex-1 truncate text-[13px]", c.unread ? "text-ink" : "text-muted")}>
                            {mine && `${t("you")}: `}
                            {c.last?.content}
                          </p>
                          {c.unread > 0 && (
                            <span className="grid min-w-5 place-items-center rounded-full bg-sun-400 px-1.5 text-[11px] font-bold text-bark-900" aria-label={t("unread", { count: c.unread })}>
                              {c.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>
        <section className={cn("min-h-0 flex-col", showThread ? "flex" : "hidden lg:flex")}>
          {children ?? (
            <div className="grid flex-1 place-items-center p-8 text-center text-sm text-muted">
              <div>
                <MessagesSquare className="mx-auto size-10 text-line-strong" aria-hidden />
                <p className="mt-3">{t("pick")}</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export async function ThreadHeader({ base, name, sub, logoFileId, rfq, profileHref }: { base: string; name: string; sub: string; logoFileId: string | null; rfq: { id: string; title: string } | null; rfqHref?: string; profileHref?: string }) {
  const t = await getTranslations("Messages");
  return (
    <header className="flex items-center gap-3 border-b border-line px-4 py-3">
      <Link href={base} className="grid size-9 place-items-center rounded-lg hover:bg-surface-2 lg:hidden" aria-label={t("back")}>
        <ArrowLeft className="size-5" aria-hidden />
      </Link>
      <SupplierAvatar name={name} logoFileId={logoFileId} className="size-10 text-xs" />
      <div className="min-w-0 flex-1">
        {profileHref ? (
          <Link href={profileHref} className="block truncate font-semibold hover:underline">
            {name}
          </Link>
        ) : (
          <p className="truncate font-semibold">{name}</p>
        )}
        <p className="truncate text-[12px] text-muted">{sub}</p>
      </div>
      {rfq && (
        <Link
          href={`${base.replace("/messages", "/rfqs")}/${rfq.id}`}
          className="hidden max-w-[40%] items-center gap-1.5 truncate rounded-lg border border-line px-2.5 py-1.5 text-[12px] font-medium hover:bg-surface-2 sm:flex"
        >
          <FileText className="size-3.5 shrink-0 text-sage-700" aria-hidden />
          <span className="truncate">{rfq.title}</span>
        </Link>
      )}
    </header>
  );
}

export async function Bubbles({ messages, me }: { messages: { id: string; content: string; createdAt: Date; senderId: string; readAt: Date | null }[]; me: string }) {
  const [t, locale] = await Promise.all([getTranslations("Messages"), getLocale()]);
  const days = messages.map((m) => formatDate(m.createdAt, locale, { dateStyle: "medium" }));
  return (
    <ol className="space-y-2">
      {messages.map((m, i) => {
        const mine = m.senderId === me;
        const day = days[i];
        const showDay = i === 0 || day !== days[i - 1];
        return (
          <li key={m.id}>
            {showDay && <p className="my-4 text-center text-[11px] font-medium uppercase tracking-wide text-subtle">{day}</p>}
            <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div className={cn("max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed", mine ? "rounded-br-md bg-bark-800 text-white" : "rounded-bl-md bg-surface-2 text-ink")}>
                <p className="whitespace-pre-line break-words">{m.content}</p>
                <p className={cn("mt-1 text-right text-[10px]", mine ? "text-white/60" : "text-muted")}>
                  {formatDate(m.createdAt, locale, { timeStyle: "short" })}
                  {mine && m.readAt && ` · ${t("read")}`}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
