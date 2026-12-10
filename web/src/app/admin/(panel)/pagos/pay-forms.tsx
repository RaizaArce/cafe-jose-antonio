"use client";

import { useActionState } from "react";
import { approveVoucher, rejectVoucher, savePaymentDetails, type SaleState } from "../../sale-actions";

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

export function VerifyForms({ paymentId, total }: { paymentId: string; total: string }) {
  const [ok, approve, approving] = useActionState<SaleState, FormData>(() => approveVoucher(paymentId), {});
  const [no, reject, rejecting] = useActionState<SaleState, FormData>(rejectVoucher.bind(null, paymentId), {});
  return (
    <div className="space-y-4">
      <form
        action={approve}
        onSubmit={(e) => {
          if (!confirm(`¿Confirmas que viste ${total} en la cuenta del negocio (app de Yape o del banco)?`)) e.preventDefault();
        }}
        className="flex flex-wrap items-center gap-3"
      >
        <button className={`${btn} border-[#1f6b3a] bg-[#1f6b3a] text-paper hover:bg-[#174f2b]`} disabled={approving}>
          ✓ Aprobar: ya vi el dinero
        </button>
        <Status state={ok} pending={approving} ok="Aprobado. El cliente será avisado." />
      </form>
      <form action={reject} className="grid gap-3 border-t border-ink/20 pt-3 sm:grid-cols-[14rem_minmax(0,1fr)_auto] sm:items-end">
        <label>
          <span className="field-label block">Motivo del rechazo</span>
          <select name="preset" defaultValue="" className={input}>
            <option value="">Elige…</option>
            <option>El pago no aparece en la cuenta</option>
            <option>El monto no coincide con el pedido</option>
            <option>La captura no se lee bien</option>
            <option>El comprobante ya se usó en otro pedido</option>
            <option>El pago se hizo a otra cuenta</option>
          </select>
        </label>
        <label>
          <span className="field-label block">Detalle (opcional)</span>
          <input name="reason" maxLength={200} className={input} />
        </label>
        <button className={`${btn} border-gourmet text-gourmet hover:bg-gourmet hover:text-paper`} disabled={rejecting}>
          Rechazar
        </button>
        <span className="sm:col-span-3">
          <Status state={no} pending={rejecting} ok="Rechazado. La IA pedirá otro comprobante." />
        </span>
      </form>
    </div>
  );
}

export function PaymentDetailsForm({ v }: { v: Record<string, string> }) {
  const [state, action, pending] = useActionState<SaleState, FormData>(savePaymentDetails, {});
  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2">
      <label className="sm:col-span-2">
        <span className="field-label block">Titular de las cuentas *</span>
        <input name="pago_titular" defaultValue={v.pago_titular} required maxLength={80} className={input} />
      </label>
      <label>
        <span className="field-label block">Número de Yape</span>
        <input name="pago_yape" defaultValue={v.pago_yape} maxLength={20} inputMode="tel" className={input} />
      </label>
      <label>
        <span className="field-label block">Número de Plin</span>
        <input name="pago_plin" defaultValue={v.pago_plin} maxLength={20} inputMode="tel" className={input} />
      </label>
      <label className="sm:col-span-2">
        <span className="field-label block">Cuentas bancarias (una por línea: banco, n.º de cuenta y CCI)</span>
        <textarea name="pago_cuentas" defaultValue={v.pago_cuentas} rows={4} maxLength={1000} className={`${input} py-2`} />
      </label>
      <label className="sm:col-span-2">
        <span className="field-label block">Instrucciones para el cliente</span>
        <textarea name="pago_instrucciones" defaultValue={v.pago_instrucciones} rows={2} maxLength={400} className={`${input} py-2`} />
      </label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button className={`${btn} bg-ink text-paper hover:bg-roast`} disabled={pending}>
          Guardar datos de pago
        </button>
        <Status state={state} pending={pending} ok="Guardado. La IA usará estos datos." />
      </div>
    </form>
  );
}
