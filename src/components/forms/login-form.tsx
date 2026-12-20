"use client";

import { useTranslations } from "next-intl";
import { useActionState, useRef } from "react";
import { login } from "@/actions/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { initialFormState } from "@/lib/validations/form";
import { PasswordInput } from "./password-input";
import { useErrorText } from "./use-error-text";

export function LoginForm({ next, demo }: { next?: string; demo: { buyer: string; supplier: string; password: string } }) {
  const t = useTranslations("Auth");
  const err = useErrorText();
  const [state, action, pending] = useActionState(login, initialFormState);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  function fillDemo(email: string) {
    if (emailRef.current) emailRef.current.value = email;
    if (passwordRef.current) passwordRef.current.value = demo.password;
    passwordRef.current?.focus();
  }

  return (
    <div className="space-y-6">
      <form action={action} className="space-y-4" noValidate>
        {next && <input type="hidden" name="next" value={next} />}
        {state.formError && <Alert tone="error">{err(state.formError)}</Alert>}
        <Field label={t("email")} htmlFor="email" error={err(state.errors?.email)}>
          <Input
            ref={emailRef}
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.values?.email}
            aria-invalid={!!state.errors?.email}
            aria-describedby={state.errors?.email ? "email-error" : undefined}
          />
        </Field>
        <Field
          label={t("password")}
          htmlFor="password"
          error={err(state.errors?.password)}
        >
          <PasswordInput ref={passwordRef} id="password" name="password" autoComplete="current-password" required aria-invalid={!!state.errors?.password} />
        </Field>
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm text-bark-700 underline-offset-4 hover:underline">
            {t("forgot")}
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={pending}>
          {t("signIn")}
        </Button>
      </form>

      <div className="rounded-2xl border border-dashed border-clay-400 bg-clay-100/40 p-4">
        <p className="text-sm font-semibold text-ink">{t("demoTitle")}</p>
        <p className="mt-0.5 text-[13px] text-muted">{t("demoText", { password: demo.password })}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {[
            { label: t("demoBuyer"), email: demo.buyer },
            { label: t("demoSupplier"), email: demo.supplier },
          ].map((d) => (
            <button
              key={d.email}
              type="button"
              onClick={() => fillDemo(d.email)}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-left text-sm hover:border-line-strong"
            >
              <span className="block font-medium">{d.label}</span>
              <span className="block truncate text-xs text-muted">{d.email}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
