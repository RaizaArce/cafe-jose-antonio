"use client";

import { useState, useTransition } from "react";
import { saveShopData, type ShopState } from "../../shop-actions";

const input = "min-h-11 w-full border-b-2 border-ink bg-transparent px-1 text-[1.05rem] outline-none focus:border-orange";
const time = "min-h-11 min-w-0 flex-1 border-b-2 border-ink bg-transparent px-1 outline-none focus:border-orange sm:w-32 sm:flex-none";
const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export type ShopFormValues = {
  whatsapp: string;
  address: string;
  hours: Record<number, [string, string][]>;
  facebook: string;
  instagram: string;
  tiktok: string;
};

// Sent by hand (not `action=`) so a rejected form keeps what was typed.
export function ShopForm({ v }: { v: ShopFormValues }) {
  const [state, setState] = useState<ShopState>({});
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        start(async () => setState(await saveShopData({}, data)));
      }}
      onChange={() => setState({})}
      className="grid gap-5 sm:grid-cols-2"
    >
      <label>
        <span className="field-label block">WhatsApp de ventas *</span>
        <input name="whatsapp" defaultValue={v.whatsapp} required maxLength={20} inputMode="tel" className={input} />
      </label>
      <label>
        <span className="field-label block">Dirección de la tienda *</span>
        <input name="direccion" defaultValue={v.address} required maxLength={160} className={input} />
      </label>

      <fieldset className="min-w-0 sm:col-span-2">
        <legend className="field-label">Horario de atención</legend>
        <p className="mt-1 text-[0.95rem] text-ink-soft">Si un día no abren, deja sus horas vacías. Si atienden de corrido, usa solo el primer turno.</p>
        <ul className="mt-2 divide-y divide-ink/15">
          {DAYS.map((day, i) => (
            <li key={day} className="grid gap-x-6 gap-y-1 py-2 lg:grid-cols-[7rem_auto_auto] lg:items-center lg:justify-start">
              <span className="font-medium">{day}</span>
              {[1, 2].map((n) => {
                const shift = v.hours[i + 1]?.[n - 1];
                const name = `${day}, ${n === 1 ? "primer" : "segundo"} turno`;
                return (
                  <span key={n} className="flex min-w-0 items-center gap-2">
                    <span className="w-16 shrink-0 text-[0.9rem] text-ink-soft">Turno {n}</span>
                    <input type="time" name={`h${i + 1}_${n}_de`} defaultValue={shift?.[0] ?? ""} aria-label={`${name}: abre`} className={time} />
                    <span className="text-ink-soft">a</span>
                    <input type="time" name={`h${i + 1}_${n}_a`} defaultValue={shift?.[1] ?? ""} aria-label={`${name}: cierra`} className={time} />
                  </span>
                );
              })}
            </li>
          ))}
        </ul>
      </fieldset>

      {(["facebook", "instagram", "tiktok"] as const).map((k) => (
        <label key={k} className="sm:col-span-2">
          <span className="field-label block">Enlace de {{ facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok" }[k]} (vacío = no se muestra)</span>
          <input name={k} defaultValue={v[k]} maxLength={200} inputMode="url" className={input} />
        </label>
      ))}

      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button className="min-h-11 border-2 border-ink bg-ink px-4 font-display text-[0.85rem] font-medium uppercase tracking-[0.12em] text-paper hover:bg-roast disabled:opacity-60" disabled={pending}>
          Guardar datos del negocio
        </button>
        <span role="status" className={`text-[0.9rem] ${state.error ? "font-medium text-gourmet" : "text-ink-soft"}`}>
          {pending ? "Guardando…" : (state.error ?? (state.saved ? "Guardado. Ya se ve en la web." : ""))}
        </span>
      </div>
    </form>
  );
}
