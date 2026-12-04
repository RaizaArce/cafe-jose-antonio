"use client";

import { useEffect, useState } from "react";
import { addToCart, type CartItem } from "@/lib/wa-cart";
import { IconCart } from "./icons";

// "Agregar al pedido": adds to Mi pedido and confirms for two seconds.
export function AddToOrder({
  item,
  qty = 1,
  disabled,
  className = "v1-btn v1-btn-cafe",
  label = "Agregar al pedido",
  icon = true,
}: {
  label?: string;
  icon?: boolean;
  item: Omit<CartItem, "key" | "qty">;
  qty?: number;
  disabled?: boolean;
  className?: string;
}) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 2000);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={label === "Agregar al pedido" ? undefined : `Agregar ${item.name} al pedido`}
      className={`${className} disabled:opacity-50`}
      onClick={() => {
        addToCart(item, qty);
        setDone(true);
      }}
    >
      {icon && <IconCart className="h-5 w-5 shrink-0" />}
      <span>{done ? "¡Agregado!" : label}</span>
      <span className="sr-only" aria-live="polite">{done ? `${item.name} agregado al pedido` : ""}</span>
    </button>
  );
}
