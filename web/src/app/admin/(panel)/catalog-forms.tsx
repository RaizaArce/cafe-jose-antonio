"use client";

import { useActionState } from "react";
import { createZone, saveFreeShipping, savePresentation, saveProduct, saveZone, type FormState } from "../actions";

type Saved = FormState & { saved?: boolean };

const input =
  "min-h-11 w-full border-b-2 border-ink bg-transparent px-1 text-[1.05rem] outline-none focus:border-orange";
const saveBtn =
  "min-h-11 border-2 border-ink px-4 font-display text-[0.85rem] font-medium uppercase tracking-[0.12em] text-ink hover:bg-ink hover:text-paper disabled:opacity-60";

function Status({ state, pending }: { state: Saved; pending: boolean }) {
  return (
    <span role="status" className={`text-[0.9rem] ${state.error ? "text-gourmet" : "text-ink-soft"}`}>
      {pending ? "Guardando…" : state.error ? state.error : state.saved ? "Guardado" : ""}
    </span>
  );
}

function SolesInput({ name, value, label }: { name: string; value: number; label: string }) {
  return (
    <span className="flex items-baseline gap-1">
      <span aria-hidden className="text-ink-soft">
        S/
      </span>
      <input
        name={name}
        defaultValue={(value / 100).toFixed(2)}
        inputMode="decimal"
        aria-label={label}
        className={`${input} tabular w-24 text-right`}
      />
    </span>
  );
}

export function ProductRow({ id, name, priceCents, available }: { id: string; name: string; priceCents: number; available: boolean }) {
  const [state, action, pending] = useActionState<Saved, FormData>(saveProduct.bind(null, id), {});
  return (
    <form action={action} className="rule-b grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[1fr_auto_auto_auto_7rem]">
      <span className="col-span-2 font-medium sm:col-span-1">{name}</span>
      <SolesInput name="price" value={priceCents} label={`Precio de ${name}`} />
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" name="available" defaultChecked={available} className="h-4 w-4 accent-[var(--roast)]" />
        Disponible
      </label>
      <button className={saveBtn} disabled={pending}>
        Guardar
      </button>
      <Status state={state} pending={pending} />
    </form>
  );
}

export function PresentationRow({
  id,
  label,
  priceCents,
  priceValidated,
  available,
}: {
  id: string;
  label: string;
  priceCents: number | null;
  priceValidated: boolean;
  available: boolean;
}) {
  const [state, action, pending] = useActionState<Saved, FormData>(savePresentation.bind(null, id), {});
  return (
    <form action={action} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-2 sm:grid-cols-[6rem_auto_auto_auto_auto_minmax(0,8rem)]">
      <span className="font-display text-[1rem] font-medium">{label}</span>
      <span className="flex items-baseline gap-1">
        <span aria-hidden className="text-ink-soft">
          S/
        </span>
        <input
          name="price"
          defaultValue={priceCents === null ? "" : (priceCents / 100).toFixed(2)}
          placeholder="por confirmar"
          inputMode="decimal"
          aria-label={`Precio de ${label}`}
          className={`${input} tabular w-32 text-right`}
        />
      </span>
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" name="validated" defaultChecked={priceValidated} className="h-4 w-4 accent-[var(--roast)]" />
        Validado
      </label>
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" name="available" defaultChecked={available} className="h-4 w-4 accent-[var(--roast)]" />
        Disponible
      </label>
      <button className={saveBtn} disabled={pending}>
        Guardar
      </button>
      <Status state={state} pending={pending} />
    </form>
  );
}

export function ZoneRow({ id, name, cents, eta, active }: { id: string; name: string; cents: number; eta: string; active: boolean }) {
  const [state, action, pending] = useActionState<Saved, FormData>(saveZone.bind(null, id), {});
  return (
    <form action={action} className="rule-b grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,12rem)_auto_auto_6rem]">
      <span className="col-span-2 font-medium sm:col-span-1">{name}</span>
      <SolesInput name="price" value={cents} label={`Envío a ${name}`} />
      <input name="eta" defaultValue={eta} aria-label={`Tiempo de entrega a ${name}`} className={`${input} col-span-2 sm:col-span-1`} />
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" name="active" defaultChecked={active} className="h-4 w-4 accent-[var(--roast)]" />
        Activo
      </label>
      <button className={saveBtn} disabled={pending}>
        Guardar
      </button>
      <Status state={state} pending={pending} />
    </form>
  );
}

export function NewZoneForm({ delivery }: { delivery: "chiclayo" | "provincia" }) {
  const [state, action, pending] = useActionState<Saved, FormData>(createZone, {});
  return (
    <form action={action} className="grid grid-cols-[1fr_auto] items-end gap-x-4 gap-y-3 pt-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,12rem)_auto_6rem]">
      <input type="hidden" name="delivery" value={delivery} />
      <label className="col-span-2 sm:col-span-1">
        <span className="field-label">{delivery === "chiclayo" ? "Nuevo distrito" : "Nuevo departamento"}</span>
        <input name="name" className={input} />
      </label>
      <label>
        <span className="field-label">Precio</span>
        <SolesInput name="price" value={0} label="Precio del nuevo destino" />
      </label>
      <label>
        <span className="field-label">Entrega</span>
        <input name="eta" placeholder="2 a 3 días hábiles" className={input} />
      </label>
      <button className={saveBtn} disabled={pending}>
        Agregar
      </button>
      <Status state={state} pending={pending} />
    </form>
  );
}

export function FreeShippingForm({ cents }: { cents: number }) {
  const [state, action, pending] = useActionState<Saved, FormData>(saveFreeShipping, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-4">
      <label>
        <span className="field-label block">Envío gratis desde (0 = nunca)</span>
        <SolesInput name="freeFrom" value={cents} label="Monto mínimo para envío gratis" />
      </label>
      <button className={saveBtn} disabled={pending}>
        Guardar
      </button>
      <Status state={state} pending={pending} />
    </form>
  );
}
