"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import { findOrder, type LookupState } from "./actions";

export function LookupForm() {
  const [state, action, pending] = useActionState<LookupState, FormData>(findOrder, {});
  return (
    <form action={action} className="mt-6 space-y-5">
      <Field label="Número de pedido" name="code" placeholder="JA-XXXXX" autoCapitalize="characters" autoComplete="off" required />
      <Field label="Celular" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="9XX XXX XXX" required />
      {state.error && (
        <p role="alert" className="text-[0.98rem] text-gourmet">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 w-full border-2 border-ink bg-ink font-display text-[1rem] font-medium uppercase tracking-[0.12em] text-paper hover:bg-roast disabled:opacity-60"
      >
        {pending ? "Buscando…" : "Ver mi pedido"}
      </button>
    </form>
  );
}
