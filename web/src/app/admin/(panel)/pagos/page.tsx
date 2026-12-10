import Link from "next/link";
import { Suspense } from "react";
import { requireVerifier } from "@/lib/admin-auth";
import { paymentMethodLabel } from "@/lib/order-labels";
import { paymentsToVerify, recentlyReviewed } from "@/lib/payments-review";
import { AutoRefresh } from "../auto-refresh";
import { VerifyForms } from "./pay-forms";

export default function PaymentsPage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando pagos…</p>}>
      <Payments />
    </Suspense>
  );
}

const soles = (c: number) => `S/ ${(c / 100).toFixed(2)}`;
const fmt = new Intl.DateTimeFormat("es-PE", { dateStyle: "short", timeStyle: "short", timeZone: "America/Lima" });
const MARK = { ok: "✓", warn: "!", bad: "✕" } as const;
const TONE = { ok: "text-[#1f6b3a]", warn: "text-ink-soft", bad: "text-gourmet font-medium" } as const;

async function Payments() {
  await requireVerifier();
  const [queue, done] = await Promise.all([paymentsToVerify(), recentlyReviewed()]);
  return (
    <>
      <AutoRefresh seconds={30} />
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Pagos por verificar</h1>
      <p className="mt-2 max-w-[72ch] text-ink-soft">
        Comprobantes que los clientes enviaron por WhatsApp. <strong className="text-ink">Una captura no prueba el pago:</strong> antes de aprobar, abre la app de Yape o del banco y confirma que el dinero llegó. Las revisiones de abajo solo ayudan.
      </p>

      {queue.length === 0 && <p className="sheet mt-6 px-4 py-8 text-center text-ink-soft">No hay pagos por verificar. Esta página se actualiza sola.</p>}

      <div className="mt-6 space-y-6">
        {queue.map(({ payment: p, order: o, items, checks }) => (
          <article key={p.id} className="sheet grid gap-5 px-4 py-4 sm:px-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
            <a href={`/admin/comprobantes/${p.voucherFile}`} target="_blank" rel="noreferrer" className="block self-start border border-ink/30 bg-paper-deep" title="Abrir captura en grande">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/admin/comprobantes/${p.voucherFile}`} alt={`Comprobante del pedido ${o.code}`} className="max-h-[28rem] w-full object-contain" />
              <span className="block px-2 py-1 text-center text-[0.85rem]">Ver en grande ↗</span>
            </a>
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-[1.5rem] font-bold">
                  <Link href={`/admin/ventas/${o.code}`} className="tabular">
                    {o.code}
                  </Link>{" "}
                  · {soles(o.totalCents)}
                </h2>
                <span className="text-ink-soft">recibido {fmt.format(p.createdAt)}</span>
              </div>
              <p className="text-ink-soft">
                {o.customerName} · {o.phone} · {paymentMethodLabel[p.method]}
                {p.aiBank && ` · ${p.aiBank}`}
              </p>
              <ul className="mt-1 text-[0.95rem]">
                {items.map((i) => (
                  <li key={i.id}>
                    {i.qty} × {i.name}
                    {i.presentation && ` ${i.presentation}`}
                    {i.option && ` · ${i.option}`}
                  </li>
                ))}
              </ul>

              <h3 className="mt-4 font-medium">Lo que leyó la IA</h3>
              <ul className="mt-1 space-y-1">
                {checks.map((c) => (
                  <li key={c.label} className={TONE[c.state]}>
                    <span aria-hidden className="inline-block w-5 font-bold">
                      {MARK[c.state]}
                    </span>
                    <strong>{c.label}:</strong> {c.detail}
                  </li>
                ))}
              </ul>
              {p.aiNote && <p className="mt-2 text-ink-soft">Nota de la IA: {p.aiNote}</p>}

              <div className="mt-5">
                <VerifyForms paymentId={p.id} total={soles(o.totalCents)} />
              </div>
            </div>
          </article>
        ))}
      </div>

      {done.length > 0 && (
        <details className="mt-8">
          <summary className="min-h-11 cursor-pointer py-2 font-medium">Últimos revisados ({done.length})</summary>
          <ul className="mt-2 space-y-1">
            {done.map((d) => (
              <li key={d.id} className="rule-b py-1">
                <Link href={`/admin/ventas/${d.code}`} className="tabular">
                  {d.code}
                </Link>{" "}
                · {d.status === "aprobado" ? "Aprobado" : `Rechazado: ${d.note ?? ""}`} · {soles(d.amountCents)} · {d.by ?? "—"}
                {d.reviewedAt && <span className="text-ink-soft"> · {fmt.format(d.reviewedAt)}</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
