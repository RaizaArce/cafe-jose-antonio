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
      className="relative flex h-11 shrink-0 items-center gap-2 rounded-[4px] px-2.5 text-[0.9375rem] font-medium text-cafe no-underline hover:bg-crema-2"
    >
      <IconCart className="h-6 w-6 text-cafe-3" />
      <span aria-hidden className="hidden sm:inline">Mi pedido</span>
      {count > 0 && (
        <span aria-hidden className="grid h-5 min-w-5 place-items-center rounded-[4px] bg-cafe px-1 text-[0.75rem] font-semibold leading-none text-crema tnum max-sm:absolute max-sm:right-0 max-sm:top-0.5">
          {count}
        </span>
      )}
    </Link>
  );
}
