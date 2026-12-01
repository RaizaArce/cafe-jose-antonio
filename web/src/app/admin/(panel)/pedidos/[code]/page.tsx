import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { formatCents } from "@/lib/money";
import { formatDateTime } from "@/lib/dates";
import { customerMessage, whatsappLink } from "@/lib/notify";
import { deliveryLabel, docTypeLabel, nextStatuses, paymentMethodLabel, statusLabel } from "@/lib/order-labels";
import { expireUnpaid, getOrderByCode, operationReuse } from "@/lib/orders";
import { ReviewPayment, StatusActions } from "./order-actions";

export default function OrderAdminPage(props: PageProps<"/admin/pedidos/[code]">) {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando pedido…</p>}>
      <OrderAdmin {...props} />
    </Suspense>
  );
}

const paymentStatusLabel = {
  iniciado: "Iniciado, sin completar",
  en_revision: "Por revisar",
  aprobado: "Aprobado",
  rechazado: "Rechazado",
} as const;

async function OrderAdmin({ params }: PageProps<"/admin/pedidos/[code]">) {
  await requireAdmin();
  await expireUnpaid();
  const { code } = await params;
  const order = await getOrderByCode(code);
  if (!order) {
    return (
      <p className="py-10">
        Pedido no encontrado. <Link href="/admin">Volver a pedidos</Link>
      </p>
    );
  }

  const toReview = order.payments.find((p) => p.status === "en_revision");
  const moves = nextStatuses(order.status, order.delivery);
  const reused = toReview ? await operationReuse(toReview.id, toReview.operationNumber) : [];
  // The customer's private link, for the WhatsApp message.
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const message = customerMessage(order, order.payments[0], `${origin}/pedido/${order.code}?t=${order.accessToken}`);

  return (
    <>
      <Link href="/admin" className="font-display text-[0.85rem] uppercase tracking-[0.14em] text-ink-soft no-underline hover:text-ink">
        ← Pedidos
      </Link>
      <header className="mt-2 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h1 className="tabular font-display text-[2.6rem] font-bold leading-none">{order.code}</h1>
          <p className="mt-1 text-ink-soft">
            {formatDateTime(order.createdAt)} · {order.source === "agente" ? "tomado por el barista virtual" : "desde la web"}
          </p>
        </div>
        <p className="border-2 border-ink px-3 py-1.5 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em]">
          {statusLabel[order.status]}
        </p>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
        <div className="space-y-6">
          {toReview && (
            <section aria-labelledby="revisar-titulo" className="sheet border-orange">
              <h2 id="revisar-titulo" className="rule-b bg-paper-deep px-5 py-3 font-display text-[1.3rem] font-bold">
                Revisar pago · {paymentMethodLabel[toReview.method]}
              </h2>
              <div className="grid gap-5 px-5 py-5 sm:grid-cols-[minmax(0,14rem)_1fr]">
                {toReview.voucherFile ? (
                  <a href={`/admin/comprobantes/${toReview.voucherFile}`} target="_blank" rel="noopener" className="block border-2 border-ink">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/admin/comprobantes/${toReview.voucherFile}`} alt={`Comprobante de ${paymentMethodLabel[toReview.method]}`} className="w-full" />
                  </a>
                ) : (
                  <p className="text-ink-soft">Sin imagen.</p>
                )}
                <div>
                  <dl className="space-y-2 text-[1.05rem]">
                    <div>
                      <dt className="field-label">Monto esperado</dt>
                      <dd className="tabular font-display text-[1.6rem] font-bold">{formatCents(toReview.amountCents)}</dd>
                    </div>
                    <div>
                      <dt className="field-label">N.º de operación</dt>
                      <dd className="tabular">{toReview.operationNumber ?? "No lo indicó"}</dd>
                    </div>
                    <div>
                      <dt className="field-label">Enviado</dt>
                      <dd>{formatDateTime(toReview.createdAt)}</dd>
                    </div>
                  </dl>
                  {reused.length > 0 && (
                    <p role="alert" className="mt-3 border-2 border-gourmet px-3 py-2 text-[0.95rem]">
                      <strong className="text-gourmet">Ojo:</strong> este número de operación ya se usó en{" "}
                      {reused.map((r, i) => (
                        <span key={r.code}>
                          {i > 0 && ", "}
                          <Link href={`/admin/pedidos/${r.code}`}>{r.code}</Link>
                        </span>
                      ))}
                      . Podría ser un comprobante repetido.
                    </p>
                  )}
                  <p className="mt-3 text-[0.95rem] text-ink-soft">
                    Verifica en la app de {paymentMethodLabel[toReview.method]} de la tienda que el pago llegó con este monto antes de aprobar.
                  </p>
                  <ReviewPayment paymentId={toReview.id} />
                </div>
              </div>
            </section>
          )}

          {moves.length > 0 && !toReview && (
            <section aria-labelledby="despacho-titulo" className="sheet">
              <h2 id="despacho-titulo" className="rule-b px-5 py-3 font-display text-[1.3rem] font-bold">
                Siguiente paso
              </h2>
              <div className="px-5 py-5">
                <StatusActions code={order.code} moves={moves} delivery={order.delivery} />
              </div>
            </section>
          )}

          <section aria-labelledby="items-titulo" className="sheet">
            <h2 id="items-titulo" className="rule-b px-5 py-3 font-display text-[1.3rem] font-bold">
              Productos
            </h2>
            <ul className="px-5">
              {order.items.map((l) => (
                <li key={l.id} className="rule-b flex items-baseline justify-between gap-4 py-3">
                  <span>
                    <span className="font-display text-[1.15rem] font-bold">{l.qty} ×</span> {l.name}
                    {l.option && <span className="text-ink-soft"> · {l.option}</span>}
                  </span>
                  <span className="tabular shrink-0">{formatCents(l.unitPriceCents * l.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1 px-5 py-4">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="tabular">{formatCents(order.subtotalCents)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Envío</dt>
                <dd className="tabular">{formatCents(order.shippingCents)}</dd>
              </div>
              <div className="flex justify-between border-t-2 border-ink pt-2">
                <dt className="field-label">Total</dt>
                <dd className="tabular font-display text-[1.5rem] font-bold">{formatCents(order.totalCents)}</dd>
              </div>
            </dl>
            {order.notes && (
              <p className="rule-t px-5 py-4">
                <span className="field-label block">Nota del cliente</span>
                {order.notes}
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section aria-labelledby="avisar-titulo" className="sheet border-orange px-5 py-4">
            <h2 id="avisar-titulo" className="font-display text-[1.3rem] font-bold">
              Avisar al cliente
            </h2>
            <p className="mt-1 text-[0.92rem] text-ink-soft">Mensaje para el estado “{statusLabel[order.status]}”:</p>
            <blockquote className="mt-2 border-l-4 border-ink/30 pl-3 text-[0.95rem] leading-snug">{message}</blockquote>
            <a
              href={whatsappLink(order.phone, message)}
              target="_blank"
              rel="noopener"
              className="mt-3 inline-flex min-h-11 items-center border-2 border-ink bg-ink px-4 font-display text-[0.9rem] uppercase tracking-[0.12em] text-paper no-underline hover:bg-roast"
            >
              Enviar por WhatsApp
            </a>
          </section>

          <section aria-labelledby="cliente-titulo" className="sheet px-5 py-4">
            <h2 id="cliente-titulo" className="font-display text-[1.3rem] font-bold">
              Cliente
            </h2>
            <p className="mt-2 text-[1.1rem] font-medium">{order.customerName}</p>
            <p className="tabular">{order.phone.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3")}</p>
            {order.email && <p className="break-all text-ink-soft">{order.email}</p>}
            <h3 className="mt-5 field-label">{deliveryLabel[order.delivery]}</h3>
            {order.delivery === "recojo" ? (
              <p>En tienda, Torres Paz 792</p>
            ) : (
              <p>
                {order.address}
                <br />
                {order.city}
                {order.reference && <span className="block text-ink-soft">Ref.: {order.reference}</span>}
              </p>
            )}
            <h3 className="mt-5 field-label">{docTypeLabel[order.docType]}</h3>
            <p>
              {order.docType === "factura"
                ? `${order.businessName} · RUC ${order.docNumber}`
                : order.docNumber
                  ? `DNI ${order.docNumber}`
                  : "Sin DNI (boleta simple)"}
            </p>
            {order.trackingCode && (
              <p className="mt-2">
                {order.carrier ? `${order.carrier} · ` : ""}guía <strong className="tabular">{order.trackingCode}</strong>
              </p>
            )}
          </section>

          <section aria-labelledby="pagos-titulo" className="sheet px-5 py-4">
            <h2 id="pagos-titulo" className="font-display text-[1.3rem] font-bold">
              Pagos
            </h2>
            {order.payments.length === 0 ? (
              <p className="mt-2 text-ink-soft">El cliente aún no paga.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {order.payments.map((p) => (
                  <li key={p.id} className="text-[0.98rem]">
                    <strong>{paymentMethodLabel[p.method]}</strong> · {formatCents(p.amountCents)} · {paymentStatusLabel[p.status]}
                    {p.providerRef && <span className="block text-[0.9rem] text-ink-soft">Ref. {p.providerRef}</span>}
                    {p.reviewNote && <span className="block text-[0.9rem] text-ink-soft">Motivo: {p.reviewNote}</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="historial-titulo" className="sheet px-5 py-4">
            <h2 id="historial-titulo" className="font-display text-[1.3rem] font-bold">
              Historial
            </h2>
            <ol className="mt-2 space-y-2.5">
              {order.events.map((e) => (
                <li key={e.id} className="text-[0.95rem] leading-snug">
                  <span className="block text-[0.85rem] text-ink-soft">
                    {formatDateTime(e.createdAt)} · {e.actor}
                  </span>
                  {e.message}
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </>
  );
}
