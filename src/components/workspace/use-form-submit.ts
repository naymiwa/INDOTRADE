"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { initialFormState, type FormState } from "@/lib/validations/form";

/*
 * Like `<form action={...}>`, but the browser does not reset the form after
 * the server answers. That matters for long forms with file inputs: when one
 * field fails validation, everything else the supplier typed (and the chosen
 * files) stays in place.
 */
export function useFormSubmit(
  action: (prev: FormState, formData: FormData) => Promise<FormState>,
  prepare?: (formData: FormData) => void,
) {
  const [state, dispatch, pending] = useActionState(action, initialFormState);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    const formData = new FormData(e.currentTarget, submitter);
    prepare?.(formData);
    startTransition(() => dispatch(formData));
  };
  return { state, onSubmit, pending };
}

/** aria props for a field that may carry a server error. */
export function invalidProps(errors: Record<string, string[]> | undefined, name: string) {
  const has = !!errors?.[name];
  return { "aria-invalid": has, "aria-describedby": has ? `${name}-error` : undefined };
}
