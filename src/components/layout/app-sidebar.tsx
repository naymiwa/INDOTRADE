"use client";

import { Bookmark, Building2, FileText, Folder, Home, Inbox, MessageSquare, Package, PackageSearch, ShieldCheck, Sparkles, Store, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import type { AppNavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils/cn";

const ICONS = { home: Home, store: Store, packageSearch: PackageSearch, file: FileText, bookmark: Bookmark, message: MessageSquare, sparkles: Sparkles, user: UserRound, building: Building2, package: Package, folder: Folder, inbox: Inbox, shield: ShieldCheck };

export function AppSidebarNav({ items, onNavigate, badges = {} }: { items: AppNavItem[]; onNavigate?: () => void; badges?: Partial<Record<AppNavItem["label"], number>> }) {
  const t = useTranslations("AppNav");
  const pathname = usePathname();
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const badge = badges[item.label];
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium transition-colors",
                active ? "bg-bark-800 text-white" : "text-bark-700 hover:bg-surface-2 hover:text-ink",
              )}
            >
              <Icon className={cn("size-[18px]", active ? "text-sun-400" : "text-muted")} aria-hidden />
              <span className="flex-1">{t(item.label)}</span>
              {badge ? (
                <span className={cn("rounded-md px-1.5 text-xs font-semibold", active ? "bg-sun-400 text-bark-900" : "bg-sun-100 text-bark-800")}>{badge}</span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
