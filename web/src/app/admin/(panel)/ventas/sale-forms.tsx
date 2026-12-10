"use client";

import { useActionState, useState } from "react";
import { markSaleDelivered, markSalePaid, voidSale, type SaleState } from "../../sale-actions";

const input = "min-h-11 w-full border-b-2 border-ink bg-transparent px-1 text-[1.05rem] outline-none focus:border-orange";
const btn =
  "min-h-11 border-2 border-ink px-4 font-display text-[0.85rem] font-medium uppercase tracking-[0.12em] text-ink hover:bg-ink hover:text-paper disabled:opacity-60";

function Status({ state, pending, ok }: { state: SaleState; pending: boolean; ok: string }) {
  return (
    <span role="status" className={`text-[0.9rem] ${state.error ? "font-medium text-gourmet" : "text-ink-soft"}`}>
      {pending ? "Guardando…" : state.error ? state.error : state.saved ? ok : ""}
    </span>
  );
}

export function PayForm({ code }: { code: string }) {
  const [state, action, pending] = useActionState<SaleState, FormData>(markSalePaid.bind(null, code), {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-4">
      <label className="min-w-[12rem]">
        <span className="field-label block">Pagó con</span>
        <select name="method" defaultValue="yape" className={input}>
          <option value="efectivo">Efectivo</option>
          <option value="yape">Yape</option>
          <option value="plin">Plin</option>
          <option value="pos">Tarjeta (POS)</option>
          <option value="transferencia">Transferencia</option>
        </select>
      </label>
      <button className={`${btn} bg-ink text-paper hover:bg-roast`} disabled={pending}>
        Registrar pago
      </button>
      <Status state={state} pending={pending} ok="Pago registrado" />
    </form>
  );
}

export function DeliverButton({ code }: { code: string }) {
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      className={btn}
      disabled={pending}
      onClick={async () => {
        setPending(true);
        try {
          await markSaleDelivered(code);
        } finally {
          setPending(false);
        }
      }}
    >
      {pending ? "…" : "Marcar entregado"}
    </button>
  );
}

export function VoidForm({ code }: { code: string }) {
  const [state, action, pending] = useActionState<SaleState, FormData>(voidSale.bind(null, code), {});
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm("¿Anular esta venta? Si ya estaba pagada, el stock vuelve.")) e.preventDefault();
      }}
      className="flex flex-wrap items-end gap-4"
    >
      <label className="min-w-[16rem] flex-1">
        <span className="field-label block">Motivo de la anulación</span>
        <input name="reason" required maxLength={200} className={input} />
      </label>
      <button className={`${btn} border-gourmet text-gourmet hover:bg-gourmet hover:text-paper`} disabled={pending}>
        Anular venta
      </button>
      <Status state={state} pending={pending} ok="Venta anulada" />
    </form>
  );
}

export function PrintButton({ code }: { code: string }) {
  // Opens a clean ticket page in a new tab; it prints itself.
  const open = (q: string) => window.open(`/admin/ticket/${code}${q}`, "_blank", "noopener");
  return (
    <span className="flex flex-wrap gap-3 print:hidden">
      <button type="button" onClick={() => open("")} className={btn}>
        Imprimir ticket
      </button>
      <button type="button" onClick={() => open("?f=a4")} className={btn}>
        Imprimir A4
      </button>
      <button type="button" onClick={() => open("?copia=preparacion")} className={btn}>
        Orden de preparación
      </button>
    </span>
  );
}
