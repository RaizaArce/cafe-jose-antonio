"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import { login, type FormState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  return (
    <form action={action} className="mt-6">
      <Field label="Contraseña" name="password" type="password" autoComplete="current-password" required error={state.error} autoFocus />
      <button
        type="submit"
        disabled={pending}
        className="mt-6 min-h-12 w-full border-2 border-ink bg-ink font-display text-[1rem] font-medium uppercase tracking-[0.12em] text-paper hover:bg-roast disabled:opacity-60"
      >
        {pending ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
