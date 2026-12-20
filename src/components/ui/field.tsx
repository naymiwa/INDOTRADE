import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type FieldProps = {
  label: ReactNode;
  htmlFor: string;
  hint?: ReactNode;
  error?: string | string[];
  optional?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** Label + control + hint/error, wired for screen readers via ids. */
export function Field({ label, htmlFor, hint, error, optional, className, children }: FieldProps) {
  const message = Array.isArray(error) ? error[0] : error;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="flex items-baseline justify-between gap-2 text-sm font-medium text-ink">
        <span>{label}</span>
        {optional && <span className="text-xs font-normal text-muted">{optional}</span>}
      </label>
      {children}
      {message ? (
        <p id={`${htmlFor}-error`} role="alert" className="text-[13px] text-error">
          {message}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-[13px] text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function FormSection({ title, description, children }: { title: ReactNode; description?: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="grid gap-5 border-t border-line pt-6 first-of-type:border-t-0 first-of-type:pt-0 md:grid-cols-[220px_1fr] md:gap-8">
      <div>
        <legend className="text-[15px] font-semibold text-ink">{title}</legend>
        {description && <p className="mt-1 text-[13px] leading-relaxed text-muted">{description}</p>}
      </div>
      <div className="grid gap-4">{children}</div>
    </fieldset>
  );
}
