"use client";

import { SendHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { sendMessage, startConversation } from "@/actions/messages";
import { useFormSubmit } from "@/components/workspace/use-form-submit";
import { Button } from "@/components/ui/button";
import { useErrorText } from "@/components/forms/use-error-text";

/**
 * Message box. "reply" posts into an existing conversation; "start" creates
 * the conversation together with its first message (no empty threads).
 */
export function Composer(
  props: { mode: "reply"; conversationId: string } | { mode: "start"; supplierId?: string; rfqId?: string; placeholder?: string },
) {
  const t = useTranslations("Messages");
  const err = useErrorText();
  const ref = useRef<HTMLTextAreaElement>(null);
  const { state, onSubmit, pending } = useFormSubmit(props.mode === "reply" ? sendMessage : startConversation);

  useEffect(() => {
    if (state.ok && ref.current) {
      ref.current.value = "";
      ref.current.focus();
    }
  }, [state]);

  const error = err(state.errors?.content ?? state.formError);
  return (
    <form onSubmit={onSubmit} className="border-t border-line bg-surface p-3" noValidate>
      {props.mode === "reply" ? (
        <input type="hidden" name="conversationId" value={props.conversationId} />
      ) : (
        <>
          {props.supplierId && <input type="hidden" name="supplierId" value={props.supplierId} />}
          {props.rfqId && <input type="hidden" name="rfqId" value={props.rfqId} />}
        </>
      )}
      <div className="flex items-end gap-2">
        <label htmlFor="content" className="sr-only">
          {t("message")}
        </label>
        <textarea
          ref={ref}
          id="content"
          name="content"
          rows={2}
          maxLength={2000}
          placeholder={props.mode === "start" && props.placeholder ? props.placeholder : t("placeholder")}
          aria-invalid={!!error}
          aria-describedby={error ? "content-error" : "content-hint"}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit();
          }}
          className="min-h-11 flex-1 resize-none rounded-[12px] border border-line-strong bg-surface px-3 py-2.5 text-sm leading-relaxed outline-none placeholder:text-subtle focus-visible:border-bark-800 focus-visible:ring-2 focus-visible:ring-sun-400/70"
        />
        <Button type="submit" size="icon" loading={pending} aria-label={t("send")}>
          {!pending && <SendHorizontal aria-hidden />}
        </Button>
      </div>
      {error ? (
        <p id="content-error" role="alert" className="mt-1.5 text-[13px] text-error">
          {error}
        </p>
      ) : (
        <p id="content-hint" className="mt-1.5 hidden text-[12px] text-subtle sm:block">
          {t("hint")}
        </p>
      )}
    </form>
  );
}
