"use client";

import { useActionState, useState } from "react";
import { Field } from "@/components/field";
import { login, type FormState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="mt-6">
      <Field label="Usuario" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required autoFocus />
      <div className="relative mt-5">
        <Field label="Contraseña" name="password" type={show ? "text" : "password"} autoComplete="current-password" required error={state.error} className="[&_input]:pr-20" />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-pressed={show}
          className="absolute top-6 right-0 min-h-11 px-2 text-[0.9rem] text-ink-soft underline hover:text-ink"
        >
          {show ? "Ocultar" : "Ver"}
        </button>
      </div>
      <label className="mt-4 flex min-h-11 items-center gap-2">
        <input type="checkbox" name="remember" className="h-4 w-4 accent-[var(--roast)]" />
        Recordarme en este equipo (30 días)
      </label>
      <button
        type="submit"
        disabled={pending}
        className="mt-4 min-h-12 w-full border-2 border-ink bg-ink font-display text-[1rem] font-medium uppercase tracking-[0.12em] text-paper hover:bg-roast disabled:opacity-60"
      >
        {pending ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
