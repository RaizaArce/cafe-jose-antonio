import type { Metadata } from "next";
import { Suspense } from "react";
import { formatCents } from "@/lib/money";
import { getPaymentWithOrder } from "@/lib/orders";
import { simulateGatewayResult } from "./actions";

export const metadata: Metadata = {
  title: "Pasarela de prueba",
  robots: { index: false },
};

// Stand-in for the payment provider's hosted checkout. Deliberately looks
// unlike the shop (and unlike any real brand): in production this page is
// the provider's own.
export default function TestCheckoutPage(props: PageProps<"/pago-prueba/[id]">) {
  return (
    <div className="min-h-dvh bg-[#eef0f3] px-4 py-10 font-sans text-[#1f2933]">
      <Suspense fallback={<p className="text-center">Cargando…</p>}>
        <Checkout {...props} />
      </Suspense>
    </div>
  );
}

async function Checkout({ params }: PageProps<"/pago-prueba/[id]">) {
  const { id } = await params;
  const row = await getPaymentWithOrder(id);

  const card = "mx-auto w-full max-w-[26rem] rounded-lg border border-[#d5d9e0] bg-white p-6 shadow-sm";
  if (!row) {
    return (
      <main className={card}>
        <h1 className="text-[1.3rem] font-bold">Pago no encontrado</h1>
      </main>
    );
  }
  const { payment, order } = row;
  const open = payment.status === "iniciado" && order.status === "pendiente_pago";

  return (
    <main className={card}>
      <p className="inline-block rounded bg-[#fff4d6] px-2 py-0.5 text-[0.85rem] font-bold text-[#7a5200]">
        MODO PRUEBA · no se cobra dinero real
      </p>
      <h1 className="mt-4 text-[1.3rem] font-bold">Pasarela de pago</h1>
      <p className="text-[#52606d]">Café & Cacao José Antonio · pedido {order.code}</p>
      <p className="mt-5 text-[0.9rem] text-[#52606d]">Total a pagar</p>
      <p className="text-[2rem] font-bold">{formatCents(payment.amountCents)}</p>

      <div className="mt-5 rounded-md border border-[#d5d9e0] bg-[#f7f8fa] px-4 py-3">
        <p className="text-[0.85rem] text-[#52606d]">Tarjeta de prueba</p>
        <p className="tabular text-[1.1rem] tracking-[0.12em]">•••• •••• •••• 1111</p>
      </div>

      {open ? (
        <div className="mt-6 grid gap-2">
          <form action={simulateGatewayResult.bind(null, payment.id, "aprobado")}>
            <button className="min-h-12 w-full rounded-md bg-[#1f6feb] font-bold text-white hover:bg-[#1858c0]">
              Pagar {formatCents(payment.amountCents)}
            </button>
          </form>
          <form action={simulateGatewayResult.bind(null, payment.id, "rechazado")}>
            <button className="min-h-11 w-full rounded-md border border-[#d5d9e0] text-[#52606d] hover:bg-[#f7f8fa]">
              Simular tarjeta rechazada
            </button>
          </form>
        </div>
      ) : (
        <p className="mt-6 text-[#52606d]">Este pago ya fue procesado.</p>
      )}
      <p className="mt-6 text-[0.85rem] text-[#52606d]">
        En producción aquí aparece la página segura de Culqi, Izipay o Mercado Pago. La tienda nunca ve ni guarda los datos de la
        tarjeta.
      </p>
    </main>
  );
}
