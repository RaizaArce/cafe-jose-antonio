import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopShell } from "@/components/shop-shell";
import { freeShippingFromCents, listProducts, listZones } from "@/lib/catalog";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = {
  title: "Completa tu pedido · Café & Cacao José Antonio",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <ShopShell crumb="Tu pedido">
      <h1 className="pt-2 font-display font-bold leading-[0.9]" style={{ fontSize: "clamp(2.4rem, min(5vw, 8svh), 4rem)" }}>
        Completa tu <span className="font-script font-bold text-caramel-ink">pedido</span>
      </h1>
      <Suspense fallback={<p className="py-16 text-ink-soft">Cargando tu pedido…</p>}>
        <Checkout />
      </Suspense>
    </ShopShell>
  );
}

// Today's prices, stock and shipping table, read at request time.
async function Checkout() {
  const [products, zones, freeFrom] = await Promise.all([listProducts(), listZones({ activeOnly: true }), freeShippingFromCents()]);
  return (
    <CheckoutForm
      prices={Object.fromEntries(products.map((p) => [p.id, { priceCents: p.priceCents, available: p.available }]))}
      zones={zones.map((z) => ({ id: z.id, delivery: z.delivery, name: z.name, cents: z.cents, eta: z.eta }))}
      freeFromCents={freeFrom}
    />
  );
}
