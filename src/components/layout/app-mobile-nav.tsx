"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { LanguageSwitcher } from "@/components/navigation/language-switcher";
import type { AppNavItem } from "@/lib/navigation";
import { AppSidebarNav } from "./app-sidebar";

export function AppMobileNav({ items, badges }: { items: AppNavItem[]; badges?: Partial<Record<AppNavItem["label"], number>> }) {
  const t = useTranslations("Nav");
  const tn = useTranslations("AppNav");
  const [open, setOpen] = useState(false);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger className="grid size-10 place-items-center rounded-[10px] border border-line bg-surface lg:hidden" aria-label={t("openMenu")}>
        <Menu className="size-5" />
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-bark-900/40 lg:hidden" />
        <DialogPrimitive.Content className="fixed inset-y-0 left-0 z-50 flex w-[min(300px,85vw)] flex-col bg-canvas p-4 shadow-[var(--shadow-pop)] data-[state=open]:animate-fade-in lg:hidden">
          <div className="mb-4 flex items-center justify-between">
            <DialogPrimitive.Title className="text-sm font-semibold text-muted">{tn("workspace")}</DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">{tn("workspace")}</DialogPrimitive.Description>
            <DialogPrimitive.Close className="grid size-9 place-items-center rounded-lg hover:bg-surface-2" aria-label={t("closeMenu")}>
              <X className="size-5" />
            </DialogPrimitive.Close>
          </div>
          <nav aria-label={tn("workspace")}>
            <AppSidebarNav items={items} badges={badges} onNavigate={() => setOpen(false)} />
          </nav>
          <div className="mt-auto border-t border-line pt-4">
            <LanguageSwitcher />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
