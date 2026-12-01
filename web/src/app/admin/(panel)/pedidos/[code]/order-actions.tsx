"use client";

import { useActionState, useState } from "react";
import { Field } from "@/components/field";
import type { DeliveryMethod, OrderStatus } from "@/db/schema";
import { statusLabel } from "@/lib/order-labels";
import { changeStatus, reviewPayment, type FormState } from "../../../actions";

const primary =
  "min-h-11 border-2 border-ink bg-ink px-5 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em] text-paper hover:bg-roast disabled:opacity-60";
const secondary =
  "min-h-11 border-2 border-ink px-5 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em] text-ink hover:bg-paper-deep disabled:opacity-60";

export function ReviewPayment({ paymentId }: { paymentId: string }) {
  const [approveState, approve, approving] = useActionState<FormState, FormData>(reviewPayment.bind(null, paymentId, true), {});
  const [rejectState, reject, rejecting] = useActionState<FormState, FormData>(reviewPayment.bind(null, paymentId, false), {});
  const [rejectOpen, setRejectOpen] = useState(false);
  const error = approveState.error ?? rejectState.error;

  return (
    <div className="mt-5">
      {!rejectOpen ? (
        <div className="flex flex-wrap gap-2">
          <form action={approve}>
            <button className={primary} disabled={approving}>
              {approving ? "Aprobando…" : "Aprobar pago"}
            </button>
          </form>
          <button type="button" className={secondary} onClick={() => setRejectOpen(true)}>
            Rechazar
          </button>
        </div>
      ) : (
        <form action={reject}>
          <Field
            label="Motivo (lo verá el cliente)"
            name="note"
            placeholder="Ej.: el monto no coincide, faltan S/ 5"
            error={rejectState.error}
            autoFocus
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={primary} disabled={rejecting}>
              {rejecting ? "Rechazando…" : "Confirmar rechazo"}
            </button>
            <button type="button" className={secondary} onClick={() => setRejectOpen(false)}>
              Volver
            </button>
          </div>
        </form>
      )}
      {error && !rejectOpen && (
        <p role="alert" className="mt-2 text-gourmet">
          {error}
        </p>
      )}
    </div>
  );
}

const moveLabel: Partial<Record<OrderStatus, string>> = {
  preparando: "Empezar a preparar",
  enviado: "Marcar como enviado",
  listo_recojo: "Listo para recoger",
  entregado: "Marcar como entregado",
  cancelado: "Cancelar pedido",
};

export function StatusActions({ code, moves, delivery }: { code: string; moves: OrderStatus[]; delivery: DeliveryMethod }) {
  const [state, action, pending] = useActionState<FormState, FormData>(changeStatus.bind(null, code), {});
  const [confirmCancel, setConfirmCancel] = useState(false);
  const forward = moves.filter((m) => m !== "cancelado");
  const canCancel = moves.includes("cancelado");

  return (
    <div>
      {forward.map((to) => (
        <form key={to} action={action} className="space-y-4">
          <input type="hidden" name="to" value={to} />
          {to === "enviado" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={delivery === "provincia" ? "Agencia" : "Repartidor (opcional)"}
                name="carrier"
                placeholder={delivery === "provincia" ? "Olva, Shalom…" : "Nombre"}
              />
              {delivery === "provincia" && <Field label="N.º de guía u orden" name="trackingCode" required />}
            </div>
          )}
          <button className={primary} disabled={pending}>
            {pending ? "Guardando…" : (moveLabel[to] ?? statusLabel[to])}
          </button>
        </form>
      ))}

      {canCancel && (
        <div className="mt-5 border-t border-ink/20 pt-4">
          {!confirmCancel ? (
            <button type="button" onClick={() => setConfirmCancel(true)} className="text-[0.98rem] text-gourmet underline">
              Cancelar pedido
            </button>
          ) : (
            <form action={action} className="flex flex-wrap items-center gap-3">
              <input type="hidden" name="to" value="cancelado" />
              <span>¿Cancelar este pedido? Si ya pagó, coordina la devolución con el cliente.</span>
              <button className="min-h-11 border-2 border-gourmet px-4 font-display text-[0.9rem] uppercase tracking-[0.12em] text-gourmet hover:bg-gourmet hover:text-paper">
                Sí, cancelar
              </button>
              <button type="button" onClick={() => setConfirmCancel(false)} className={secondary}>
                No
              </button>
            </form>
          )}
        </div>
      )}

      {state.error && (
        <p role="alert" className="mt-3 text-gourmet">
          {state.error}
        </p>
      )}
    </div>
  );
}
