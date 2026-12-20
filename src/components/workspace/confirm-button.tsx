"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";

/** A destructive action that always asks first. */
export function ConfirmButton({
  trigger,
  title,
  description,
  confirmLabel,
  successMessage,
  onConfirm,
  confirmVariant = "danger",
}: {
  trigger: ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  successMessage: string;
  onConfirm: () => Promise<{ ok: boolean }>;
  confirmVariant?: "danger" | "primary" | "dark";
}) {
  const tc = useTranslations("Common");
  const te = useTranslations("Errors");
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={title} description={description} closeLabel={tc("close")}>
        <div className="flex justify-end gap-2">
          <DialogClose asChild>
            <Button variant="outline">{tc("cancel")}</Button>
          </DialogClose>
          <Button
            variant={confirmVariant}
            loading={pending}
            onClick={() =>
              start(async () => {
                const r = await onConfirm();
                if (r.ok) {
                  toast.success(successMessage);
                  setOpen(false);
                } else toast.error(te("actionFailed"));
              })
            }
          >
            {confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
