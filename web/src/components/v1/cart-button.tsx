"use client";

import Link from "next/link";
import { useCart } from "@/lib/wa-cart";
import { IconCart } from "./icons";

export function CartButton() {
  const items = useCart();
  const count = items.reduce((s, i) => s + i.qty, 0);
  return (
    <Link
      href="/mi-pedido"
      aria-label={count ? `Mi pedido, ${count} productos` : "Mi pedido, vacío"}
      className="relative grid h-11 w-11 shrink-0 place-items-center rounded-md border border-kraft text-cafe no-underline hover:bg-crema-2"
    >
      <IconCart className="h-6 w-6" />
      {count > 0 && (
        <span aria-hidden className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-cafe px-1 text-[0.75rem] font-bold leading-none text-crema tabular">
          {count}
        </span>
      )}
    </Link>
  );
}
