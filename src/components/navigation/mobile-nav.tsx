"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { LanguageSwitcher } from "./language-switcher";
import { NavLinks, type NavItem } from "./nav-links";

/** Slide-in panel for < lg screens. Radix gives focus trap + Escape handling. */
export function MobileNav({ items, footer }: { items: NavItem[]; footer: ReactNode }) {
  const t = useTranslations("Nav");
  const [open, setOpen] = useState(false);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger className="grid size-10 place-items-center rounded-[10px] border border-line bg-surface lg:hidden" aria-label={t("openMenu")}>
        <Menu className="size-5" />
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-bark-900/40 data-[state=open]:animate-fade-in lg:hidden" />
        <DialogPrimitive.Content className="fixed inset-y-0 right-0 z-50 flex w-[min(320px,88vw)] flex-col bg-canvas p-5 shadow-[var(--shadow-pop)] data-[state=open]:animate-fade-in lg:hidden">
          <div className="mb-6 flex items-center justify-between">
            <DialogPrimitive.Title className="text-sm font-semibold text-muted">{t("main")}</DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">{t("main")}</DialogPrimitive.Description>
            <DialogPrimitive.Close className="grid size-9 place-items-center rounded-lg hover:bg-surface-2" aria-label={t("closeMenu")}>
              <X className="size-5" />
            </DialogPrimitive.Close>
          </div>
          <nav aria-label={t("main")}>
            <NavLinks items={items} className="flex flex-col gap-1" onNavigate={() => setOpen(false)} />
          </nav>
          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-5" onClick={() => setOpen(false)}>
            <LanguageSwitcher className="self-start" />
            {footer}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
