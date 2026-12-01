import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ShopShell } from "@/components/shop-shell";
import { business } from "@/data/site";
import { formatCents } from "@/lib/money";
import { deliveryLabel, paymentMethodLabel, statusForCustomer, statusLabel } from "@/lib/order-labels";
import { expireUnpaid, getOrderForCustomer, UNPAID_EXPIRY_HOURS, type OrderDetail } from "@/lib/orders";
import { PaymentPanel } from "./payment-panel";
import { ScrollToStatus } from "./scroll-to-status";

export const metadata: Metadata = {
  title: "Tu pedido · Café & Cacao José Antonio",
  robots: { index: false },
};

export default function OrderPage(props: PageProps<"/pedido/[code]">) {
  return (
    <ShopShell crumb="Tu pedido">
      <Suspense fallback={<p className="py-16 text-ink-soft">Cargando tu pedido…</p>}>
        <OrderView {...props} />
      </Suspense>
    </ShopShell>
  );
}

async function OrderView({ params, searchParams }: PageProps<"/pedido/[code]">) {
  const { code } = await params;
  const { t } = await searchParams;
  const token = typeof t === "string" ? t : "";
  await expireUnpaid();
  const order = await getOrderForCustomer(code, token);

  if (!order) {
    return (
      <div className="sheet mt-4 px-5 py-12 sm:px-8">
        <h1 className="font-display text-[2.2rem] font-bold leading-none">No encontramos este pedido</h1>
        <p className="mt-3 max-w-[52ch] text-ink-soft">
          Revisa que el enlace esté completo, o búscalo con tu número de pedido y tu celular en{" "}
          <Link href="/pedido/consulta" className="text-ink underline">
            Consulta tu pedido
          </Link>
          .
        </p>
        <a
          href={`https://wa.me/${business.whatsapp}`}
          target="_blank"
          rel="noopener"
          className="mt-6 inline-flex min-h-12 items-center border-2 border-ink px-6 font-display text-[1rem] font-medium uppercase tracking-[0.12em] text-ink no-underline hover:bg-paper-deep"
        >
          WhatsApp {business.phoneDisplay}
        </a>
      </div>
    );
  }

  const rejected = order.payments.find((p) => p.status === "rechazado");
  const showRejected = order.status === "pendiente_pago" && rejected;

  return (
    <>
      <header id="estado" className="scroll-mt-24 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pt-2 pb-5">
        <div>
          <p className="field-label">Pedido</p>
          <h1 className="tabular font-display font-bold leading-[0.9]" style={{ fontSize: "clamp(2.4rem, min(5vw, 8svh), 4rem)" }}>
            {order.code}
          </h1>
        </div>
        <p className="border-2 border-ink px-3 py-1.5 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em]">
          {statusLabel[order.status]}
        </p>
      </header>

      <Progress order={order} />

      <p className="mt-5 font-script text-[1.7rem] leading-tight text-caramel-ink">{statusForCustomer[order.status]}</p>
      {order.status === "pendiente_pago" && (
        <p className="mt-1 text-ink-soft">Si no se paga en {UNPAID_EXPIRY_HOURS} horas, el pedido se cancela solo.</p>
      )}
      {order.status === "enviado" && order.trackingCode && (
        <p className="mt-1 text-[1.05rem]">
          {order.carrier ? `${order.carrier} · ` : ""}Guía <strong className="tabular">{order.trackingCode}</strong>
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
        <div className="space-y-6">
          {showRejected && (
            <div role="alert" className="border-2 border-gourmet px-5 py-4">
              <p className="font-display text-[1.1rem] font-bold text-gourmet">No pudimos confirmar tu pago anterior</p>
              <p className="mt-1 text-ink-soft">
                {rejected.reviewNote || "Vuelve a intentarlo o escríbenos por WhatsApp."}
              </p>
            </div>
          )}

          {order.status === "pendiente_pago" ? (
            <PaymentPanel code={order.code} token={token} totalCents={order.totalCents} />
          ) : (
            <PaidNote order={order} />
          )}
        </div>

        <Summary order={order} />
      </div>
    </>
  );
}

const steps = [
  { key: "registrado", label: "Registrado" },
  { key: "pagado", label: "Pagado" },
  { key: "preparando", label: "En preparación" },
  { key: "camino", label: "En camino" },
  { key: "entregado", label: "Entregado" },
] as const;

function stepIndex(order: OrderDetail): number {
  switch (order.status) {
    case "pendiente_pago":
    case "pago_en_revision":
      return 0;
    case "pagado":
      return 1;
    case "preparando":
      return 2;
    case "enviado":
    case "listo_recojo":
      return 3;
    case "entregado":
      return 4;
    default:
      return -1;
  }
}

function Progress({ order }: { order: OrderDetail }) {
  if (order.status === "cancelado") return null;
  const at = stepIndex(order);
  const labelOf = (s: (typeof steps)[number]) =>
    s.key === "camino" && order.delivery === "recojo" ? "Listo para recoger" : s.label;
  return (
    <div>
      {/* Phones: the bar alone is too narrow for five labels, so name the current step above it. */}
      <p aria-hidden className="mb-2 font-display text-[0.9rem] uppercase tracking-[0.1em] sm:hidden">
        Paso {at + 1} de {steps.length} · {labelOf(steps[at] ?? steps[0])}
      </p>
      <ol aria-label="Avance del pedido" className="grid grid-cols-5 border-2 border-ink">
        {steps.map((s, i) => (
          <li
            key={s.key}
            aria-current={i === at ? "step" : undefined}
            className={`flex h-3 items-center justify-center text-center font-display text-[0.9rem] uppercase leading-tight tracking-[0.1em] sm:h-auto sm:min-h-14 sm:px-1.5 sm:py-2 ${
              i > 0 ? "border-l border-ink/60" : ""
            } ${i <= at ? "bg-ink text-paper" : "text-ink-soft"}`}
          >
            <span className="sr-only sm:not-sr-only">{labelOf(s)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function PaidNote({ order }: { order: OrderDetail }) {
  const last = order.payments[0];
  return (
    <section className="sheet px-5 py-5 sm:px-8">
      <ScrollToStatus />
      <h2 className="font-display text-[1.4rem] font-bold leading-none">Pago</h2>
      {last ? (
        <p className="mt-3 text-[1.05rem]">
          {paymentMethodLabel[last.method]} · {formatCents(last.amountCents)} ·{" "}
          {last.status === "aprobado" ? "confirmado" : last.status === "en_revision" ? "en revisión" : last.status}
        </p>
      ) : (
        <p className="mt-3 text-ink-soft">Sin pagos registrados.</p>
      )}
      <p className="mt-4 text-ink-soft">
        Guarda este enlace para ver cómo avanza tu pedido. ¿Dudas?{" "}
        <a
          href={`https://wa.me/${business.whatsapp}?text=${encodeURIComponent(`Hola, consulto por mi pedido ${order.code}.`)}`}
          target="_blank"
          rel="noopener"
          className="text-ink underline"
        >
          Escríbenos por WhatsApp
        </a>
        .
      </p>
    </section>
  );
}

function Summary({ order }: { order: OrderDetail }) {
  return (
    <aside aria-labelledby="resumen-titulo" className="sheet">
      <h2 id="resumen-titulo" className="rule-b px-5 py-4 font-display text-[1.4rem] font-bold leading-none">
        Resumen
      </h2>
      <ul className="px-5">
        {order.items.map((l) => (
          <li key={l.id} className="rule-b flex items-baseline justify-between gap-4 py-3">
            <span>
              <span className="block leading-snug">
                {l.qty} × {l.name}
              </span>
              {l.option && <span className="block text-[0.92rem] text-ink-soft">{l.option}</span>}
            </span>
            <span className="tabular shrink-0 font-display font-bold">{formatCents(l.unitPriceCents * l.qty)}</span>
          </li>
        ))}
      </ul>
      <dl className="space-y-1.5 px-5 py-4">
        <div className="flex justify-between">
          <dt className="text-ink-soft">Subtotal</dt>
          <dd className="tabular">{formatCents(order.subtotalCents)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-soft">{deliveryLabel[order.delivery]}</dt>
          <dd className="tabular">{order.shippingCents ? formatCents(order.shippingCents) : "Gratis"}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t-2 border-ink pt-2">
          <dt className="field-label">Total</dt>
          <dd className="tabular font-display text-[1.7rem] font-bold">{formatCents(order.totalCents)}</dd>
        </div>
      </dl>
      <div className="rule-t px-5 py-4 text-[0.98rem]">
        <p className="font-medium">{order.customerName}</p>
        {order.delivery === "recojo" ? (
          <p className="text-ink-soft">Recojo en {business.address}</p>
        ) : (
          <p className="text-ink-soft">
            {order.address}, {order.city}
          </p>
        )}
        <Link href="/" className="mt-3 inline-block text-ink underline">
          Volver a la tienda
        </Link>
      </div>
    </aside>
  );
}
