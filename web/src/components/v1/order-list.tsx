"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { formatCents } from "@/lib/money";
import { cartMessage, cartTotal, clearCart, removeItem, setQty, syncCart, useCart } from "@/lib/wa-cart";
import { whatsappLink } from "@/lib/whatsapp";
import { IconCart, IconWhatsApp } from "./icons";

const noop = () => () => {};

export function OrderList() {
  const items = useCart();
  // Prices and stock may have changed in the panel since the items were added:
  // check on opening and every time the customer comes back to this tab.
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/catalogo", { cache: "no-store", signal: AbortSignal.timeout(8000) });
        if (res.ok) syncCart((await res.json()).catalog);
      } catch {
        // Offline: the saved order is still usable; the shop confirms the total.
      }
      setChecked(true);
    };
    check();
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, []);
  // False on the server and during hydration: avoids flashing "empty order".
  const ready = useSyncExternalStore(noop, () => true, () => false);
  if (!ready) {
    return <div className="py-14 text-cafe-3" role="status">Cargando tu pedido…</div>;
  }
  if (!items.length) {
    return (
      <div className="flex flex-col items-start border-y border-kraft py-14">
        <IconCart className="h-8 w-8 text-cafe-3" />
        <p className="v1-h3 mt-4">Tu pedido está vacío</p>
        <p className="mt-1 text-cafe-3">Agrega productos desde la tienda y envíanos todo en un solo mensaje.</p>
        <Link href="/tienda" className="v1-btn v1-btn-cafe mt-8">Ir a la tienda</Link>
      </div>
    );
  }
  const { cents, pending } = cartTotal(items);
  const sendable = items.some((i) => !i.unavailable);
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-16 lg:items-start">
      <ul className="divide-y divide-kraft border-y border-kraft">
        {items.map((i) => (
          <li key={i.key} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-5">
            <span className="relative block h-20 w-16 shrink-0 overflow-hidden bg-crema-2">
              {i.image && <Image src={i.image} alt="" fill sizes="4rem" className="v1-grade object-cover" />}
            </span>
            <div className="min-w-0 flex-1 basis-40">
              <Link href={`/tienda/${i.productId}`} className="block font-serif text-[1.125rem] leading-snug font-semibold text-cafe no-underline hover:underline">{i.name}</Link>
              <p className="text-[0.875rem] text-cafe-3">{[i.presentation, i.option].filter(Boolean).join(" · ")}</p>
              <p className="tnum text-[0.9375rem]">{i.unavailable ? <span className="font-semibold text-agotado">Agotado: no se incluye en el pedido</span> : i.priceCents === null ? "Precio por confirmar" : `${formatCents(i.priceCents)} c/u`}</p>
            </div>
            <div className="flex items-center gap-1" role="group" aria-label={`Cantidad de ${i.name}`}>
              <button type="button" onClick={() => setQty(i.key, i.qty - 1)} className="grid h-11 w-11 place-items-center rounded-[4px] border border-kraft hover:border-cafe-3 disabled:opacity-40" disabled={i.qty <= 1} aria-label={`Quitar uno de ${i.name}`}>−</button>
              <span className="tnum w-8 text-center font-semibold">{i.qty}</span>
              <button type="button" onClick={() => setQty(i.key, i.qty + 1)} className="grid h-11 w-11 place-items-center rounded-[4px] border border-kraft hover:border-cafe-3" aria-label={`Agregar uno de ${i.name}`}>+</button>
            </div>
            <button type="button" onClick={() => removeItem(i.key)} aria-label={`Quitar ${i.name} del pedido`} className="min-h-11 text-[0.875rem] text-cafe-3 underline hover:text-cafe">Quitar</button>
          </li>
        ))}
      </ul>

      <aside className="rounded-[4px] bg-crema-2 p-6 sm:p-8 lg:sticky lg:top-28">
        <h2 className="v1-eyebrow">Resumen</h2>
        <p className="mt-4 flex items-baseline justify-between gap-4 text-[1rem]">
          <span>Total referencial</span>
          <strong className="tnum font-serif text-[1.75rem] font-semibold">{cents ? formatCents(cents) : "Por confirmar"}</strong>
        </p>
        {pending && <p className="mt-1 text-[0.875rem] text-cafe-3">Hay productos con precio por confirmar.</p>}
        <p className="mt-4 border-t border-kraft pt-4 text-[0.875rem] text-cafe-3">
          Te respondemos con el total final y el costo de envío. Pagas por Yape o transferencia y verificamos tu pago.
        </p>
        <button
          type="button"
          disabled={!checked || !sendable}
          onClick={() => window.open(whatsappLink(cartMessage(items, window.location.origin)), "_blank", "noopener")}
          className="v1-btn v1-btn-wa mt-6 w-full disabled:opacity-50"
        >
          <IconWhatsApp className="h-5 w-5" /> Enviar pedido por WhatsApp
        </button>
        <button type="button" onClick={() => window.confirm("¿Vaciar todo el pedido?") && clearCart()} className="mt-3 min-h-11 w-full text-[0.875rem] text-cafe-3 underline hover:text-cafe">
          Vaciar pedido
        </button>
      </aside>
    </div>
  );
}
