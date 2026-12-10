import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ADMIN_ROLES, requireStaff } from "@/lib/admin-auth";
import { paymentMethodLabel, statusLabel } from "@/lib/order-labels";
import { getSale } from "@/lib/sales";
import { Thumb } from "../../thumb";
import { DeliverButton, PayForm, PrintButton, VoidForm } from "../sale-forms";

export default function SalePage(props: PageProps<"/admin/ventas/[code]">) {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando venta…</p>}>
      <Sale {...props} />
    </Suspense>
  );
}

const soles = (c: number) => `S/ ${(c / 100).toFixed(2)}`;
const fmt = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Lima" });
const CHANNEL: Record<string, string> = { tienda: "Tienda", whatsapp: "WhatsApp", web: "Web", agente: "WhatsApp (IA)" };

async function Sale({ params, searchParams }: PageProps<"/admin/ventas/[code]">) {
  const me = await requireStaff();
  const { code } = await params;
  const s = await getSale(code);
  if (!s) notFound();
  const fresh = (await searchParams).nueva;
  const pending = s.status === "pendiente_pago" || s.status === "pago_en_revision";
  const paid = ["pagado", "preparando", "enviado", "listo_recojo"].includes(s.status);
  const pay = s.payments.find((p) => p.status === "aprobado");

  return (
    <>
      <Link href="/admin/ventas" className="text-ink-soft print:hidden">
        ← Ventas
      </Link>
      {fresh && (
        <p role="status" className="mt-3 border-l-4 border-ink bg-paper-deep px-3 py-2 print:hidden">
          Venta registrada.{" "}
          <Link href="/admin/ventas/nueva" className="font-medium">
            Registrar otra venta →
          </Link>
        </p>
      )}

      {/* The note itself: what gets printed */}
      <article className="sheet mt-4 max-w-[40rem] px-5 py-5 print:border-0 print:p-0">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-[1.1rem] font-bold uppercase tracking-[0.08em]">Café &amp; Cacao José Antonio</p>
            <p className="text-[0.9rem] text-ink-soft">Nota de venta · no es comprobante de pago</p>
          </div>
          <span className="relative hidden h-12 w-12 shrink-0 print:block">
            <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized />
          </span>
        </header>
        <h1 className="tabular mt-3 font-display text-[2rem] font-bold leading-none">{s.code}</h1>
        <p className="mt-1 text-ink-soft">
          {fmt.format(s.createdAt)} · {CHANNEL[s.source] ?? s.source} · {s.customerName}
          {s.phone !== "—" && ` · ${s.phone}`}
        </p>
        <p className="mt-1 print:hidden">
          Estado: <strong>{s.status === "cancelado" ? "Anulada" : s.status === "pagado" && s.source !== "web" ? "Pagado" : statusLabel[s.status]}</strong>
          {pay && ` · ${paymentMethodLabel[pay.method]}`}
        </p>

        <table className="mt-4 w-full text-left">
          <thead>
            <tr className="rule-b text-[0.85rem] text-ink-soft">
              <th className="py-1 font-medium">Producto</th>
              <th className="py-1 text-right font-medium">Cant.</th>
              <th className="py-1 text-right font-medium">P. unit.</th>
              <th className="py-1 text-right font-medium">Importe</th>
            </tr>
          </thead>
          <tbody>
            {s.items.map((it) => (
              <tr key={it.id} className="rule-b">
                <td className="py-1">
                  <span className="flex items-center gap-3">
                    <Thumb src={it.image} size="h-9 w-9" />
                    <span>
                      {it.name}
                      {it.presentation && ` · ${it.presentation}`}
                      {it.option && <span className="text-ink-soft"> · {it.option}</span>}
                    </span>
                  </span>
                </td>
                <td className="tabular py-1 text-right">{it.qty}</td>
                <td className="tabular py-1 text-right">{soles(it.unitPriceCents)}</td>
                <td className="tabular py-1 text-right">{soles(it.unitPriceCents * it.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="mt-2 ml-auto max-w-[16rem]">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="tabular">{soles(s.subtotalCents)}</dd>
          </div>
          {s.discountCents > 0 && (
            <div className="flex justify-between">
              <dt>Descuento</dt>
              <dd className="tabular">− {soles(s.discountCents)}</dd>
            </div>
          )}
          {s.shippingCents > 0 && (
            <div className="flex justify-between">
              <dt>Envío</dt>
              <dd className="tabular">{soles(s.shippingCents)}</dd>
            </div>
          )}
          <div className="flex justify-between font-display text-[1.3rem] font-bold">
            <dt>Total</dt>
            <dd className="tabular">{soles(s.totalCents)}</dd>
          </div>
        </dl>
        {s.notes && <p className="mt-3 text-ink-soft">Nota: {s.notes}</p>}
        <p className="mt-3 text-[0.85rem] text-ink-soft">Atendió: {s.by ?? "—"}</p>
      </article>

      <div className="mt-5 flex max-w-[40rem] flex-col gap-5 print:hidden">
        <div className="flex flex-wrap gap-3">
          <PrintButton code={s.code} />
          {paid && <DeliverButton code={s.code} />}
        </div>
        {pending && (
          <section aria-labelledby="pago" className="sheet px-4 py-4">
            <h2 id="pago" className="font-display text-[1.3rem] font-bold">
              Registrar pago
            </h2>
            <p className="mb-2 text-ink-soft">Al registrarlo, el stock baja.</p>
            <PayForm code={s.code} />
          </section>
        )}
        {ADMIN_ROLES.includes(me.role) && s.status !== "cancelado" && s.status !== "entregado" && (
          <section aria-labelledby="anular" className="sheet px-4 py-4">
            <h2 id="anular" className="font-display text-[1.3rem] font-bold">
              Anular venta
            </h2>
            <VoidForm code={s.code} />
          </section>
        )}
        <details>
          <summary className="min-h-11 cursor-pointer py-2 font-medium">Historial ({s.events.length})</summary>
          <ul className="mt-1 space-y-1 text-[0.95rem]">
            {s.events.map((e) => (
              <li key={e.id}>
                <span className="tabular text-ink-soft">{fmt.format(e.createdAt)}</span> · {e.message}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </>
  );
}
