"use client";

import { ChevronDown, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { signOut } from "@/actions/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/i18n/navigation";
import { dashboardPathFor, type Role } from "@/lib/navigation";

export function UserMenu({ name, email, role }: { name: string; email: string; role: Role }) {
  const t = useTranslations("Nav");
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-[10px] border border-line bg-surface py-1 pl-1 pr-2 text-sm hover:bg-surface-2"
        aria-label={t("account")}
      >
        <span className="grid size-7 place-items-center rounded-lg bg-sage-400 text-xs font-bold text-bark-900">{initials}</span>
        <span className="hidden max-w-32 truncate font-medium lg:inline">{name}</span>
        <ChevronDown className="size-4 text-muted" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>
          {t("signedInAs")}
          <span className="block truncate font-medium text-ink">{email}</span>
          <span className="block">{t(`account_${role}`)}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={dashboardPathFor(role)}>
            <LayoutDashboard /> {t("dashboard")}
          </Link>
        </DropdownMenuItem>
        {role !== "ADMIN" && (
          <DropdownMenuItem asChild>
            <Link href={role === "BUYER" ? "/buyer/profile" : "/supplier/profile"}>
              <UserRound /> {t("profile")}
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <form action={signOut}>
          <DropdownMenuItem asChild onSelect={(event) => event.preventDefault()}>
            <button type="submit" className="w-full">
              <LogOut /> {t("signOut")}
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
