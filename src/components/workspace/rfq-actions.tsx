"use client";

import { Check, MessageSquare, Pencil, Star, Trash2, X, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { toast } from "sonner";
import { closeRfq, decideQuotation, deleteDraftRfq } from "@/actions/rfqs";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { ConfirmButton } from "./confirm-button";

export function DraftRfqActions({ id, title }: { id: string; title: string }) {
  const t = useTranslations("RfqDetail");
  const tc = useTranslations("Common");
  const router = useRouter();
  return (
    <>
      <Button asChild>
        <Link href={`/buyer/rfqs/${id}/edit`}>
          <Pencil aria-hidden /> {t("editSubmit")}
        </Link>
      </Button>
      <ConfirmButton
        trigger={
          <Button variant="outline" className="text-error">
            <Trash2 aria-hidden /> {tc("delete")}
          </Button>
        }
        title={t("deleteTitle")}
        description={t("deleteText", { title })}
        confirmLabel={tc("delete")}
        successMessage={t("deletedToast")}
        onConfirm={async () => {
          const r = await deleteDraftRfq(id);
          if (r.ok) router.push("/buyer/rfqs");
          return r;
        }}
      />
    </>
  );
}

export function CloseRfqButton({ id }: { id: string }) {
  const t = useTranslations("RfqDetail");
  return (
    <ConfirmButton
      trigger={
        <Button variant="outline">
          <XCircle aria-hidden /> {t("close")}
        </Button>
      }
      title={t("closeTitle")}
      description={t("closeText")}
      confirmLabel={t("close")}
      successMessage={t("closedToast")}
      onConfirm={() => closeRfq(id)}
    />
  );
}

/** Buyer's decision buttons on one quotation. */
export function QuoteDecision({ id, supplier, status, canDecide, messageHref }: { id: string; supplier: string; status: string; canDecide: boolean; messageHref: string }) {
  const t = useTranslations("RfqDetail");
  const te = useTranslations("Errors");
  const [pending, start] = useTransition();
  const run = (d: "shortlist" | "decline") =>
    start(async () => {
      const r = await decideQuotation(id, d);
      if (r.ok) toast.success(d === "shortlist" ? t("shortlistedToast", { supplier }) : t("declinedToast", { supplier }));
      else toast.error(te("actionFailed"));
    });
  const open = canDecide && (status === "SUBMITTED" || status === "SHORTLISTED");
  return (
    <div className="flex flex-col gap-1.5">
      {open && (
        <ConfirmButton
          trigger={
            <Button size="sm" className="w-full">
              <Check aria-hidden /> {t("accept")}
            </Button>
          }
          title={t("acceptTitle", { supplier })}
          description={t("acceptText")}
          confirmLabel={t("accept")}
          confirmVariant="primary"
          successMessage={t("acceptedToast", { supplier })}
          onConfirm={() => decideQuotation(id, "accept")}
        />
      )}
      <div className="flex gap-1.5">
        {open && status === "SUBMITTED" && (
          <Button size="sm" variant="outline" className="flex-1" disabled={pending} onClick={() => run("shortlist")} aria-label={t("shortlistName", { supplier })}>
            <Star aria-hidden /> {t("shortlist")}
          </Button>
        )}
        {open && (
          <Button size="sm" variant="ghost" className="text-error" disabled={pending} onClick={() => run("decline")} aria-label={t("declineName", { supplier })}>
            <X aria-hidden />
          </Button>
        )}
        <Button asChild size="sm" variant="ghost" className={open ? "" : "flex-1"} aria-label={t("messageName", { supplier })}>
          <Link href={messageHref}>
            <MessageSquare aria-hidden /> {!open && t("message")}
          </Link>
        </Button>
      </div>
    </div>
  );
}
