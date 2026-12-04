"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import Link from "next/link";
import { formatCents } from "@/lib/money";
import { cartMessage, cartTotal, clearCart, removeItem, setQty, useCart } from "@/lib/wa-cart";
import { whatsappLink } from "@/lib/whatsapp";
import { IconCart, IconWhatsApp } from "./icons";

const noop = () => () => {};

export function OrderList() {
  const items = useCart();
  // False on the server and during hydration: avoids flashing "empty order".
  const ready = useSyncExternalStore(noop, () => true, () => false);
  if (!ready) {
    return <div className="v1-card px-6 py-14 text-center text-cafe-3" role="status">Cargando tu pedido…</div>;
  }
  if (!items.length) {
    return (
      <div className="v1-card flex flex-col items-center px-6 py-14 text-center">
        <IconCart className="h-12 w-12 text-dorado-2" />
        <p className="mt-3 text-[1.2rem] font-bold">Tu pedido está vacío</p>
        <p className="mt-1 text-cafe-3">Agrega productos desde la tienda y envíanos todo en un solo mensaje.</p>
        <Link href="/tienda" className="v1-btn v1-btn-cafe mt-6">Ir a la tienda <span aria-hidden>→</span></Link>
      </div>
    );
  }
  const { cents, pending } = cartTotal(items);
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start">
      <ul className="v1-card divide-y divide-kraft">
        {items.map((i) => (
          <li key={i.key} className="flex flex-wrap items-center gap-4 p-4">
            <span className="relative block h-20 w-16 shrink-0 overflow-hidden rounded bg-crema-2">
              {i.image && <Image src={i.image} alt="" fill sizes="4rem" className="v1-grade object-cover" />}
            </span>
            <div className="min-w-0 flex-1 basis-40">
              <Link href={`/tienda/${i.productId}`} className="font-bold text-cafe no-underline hover:underline">{i.name}</Link>
              <p className="text-[0.95rem] text-cafe-3">{[i.presentation, i.option].filter(Boolean).join(" · ")}</p>
              <p className="text-[0.95rem] tabular">{i.priceCents === null ? "Precio por confirmar" : `${formatCents(i.priceCents)} c/u`}</p>
            </div>
            <div className="flex items-center gap-1" role="group" aria-label={`Cantidad de ${i.name}`}>
              <button type="button" onClick={() => setQty(i.key, i.qty - 1)} className="grid h-9 w-9 place-items-center rounded-md border border-kraft disabled:opacity-40" disabled={i.qty <= 1} aria-label={`Quitar uno de ${i.name}`}>−</button>
              <span className="w-8 text-center font-bold tabular">{i.qty}</span>
              <button type="button" onClick={() => setQty(i.key, i.qty + 1)} className="grid h-9 w-9 place-items-center rounded-md border border-kraft" aria-label={`Agregar uno de ${i.name}`}>+</button>
            </div>
            <button type="button" onClick={() => removeItem(i.key)} aria-label={`Quitar ${i.name} del pedido`} className="text-[0.95rem] text-cafe-3 underline hover:text-cafe">Quitar</button>
          </li>
        ))}
      </ul>

      <aside className="v1-card p-6 lg:sticky lg:top-24">
        <h2 className="text-[1.3rem] font-extrabold">Resumen</h2>
        <p className="mt-3 flex justify-between text-[1.15rem]">
          <span>Total referencial</span>
          <strong className="tabular">{cents ? formatCents(cents) : "Por confirmar"}</strong>
        </p>
        {pending && <p className="mt-1 text-[0.92rem] text-cafe-3">Hay productos con precio por confirmar.</p>}
        <p className="mt-3 text-[0.95rem] text-cafe-2">
          Te respondemos con el total final y el costo de envío. Pagas por Yape o transferencia y verificamos tu pago.
        </p>
        <button
          type="button"
          onClick={() => window.open(whatsappLink(cartMessage(items, window.location.origin)), "_blank", "noopener")}
          className="v1-btn v1-btn-wa mt-5 w-full justify-center"
        >
          <IconWhatsApp className="h-5 w-5" /> Enviar pedido por WhatsApp
        </button>
        <button type="button" onClick={() => window.confirm("¿Vaciar todo el pedido?") && clearCart()} className="mt-3 w-full text-[0.95rem] text-cafe-3 underline hover:text-cafe">
          Vaciar pedido
        </button>
      </aside>
    </div>
  );
}
