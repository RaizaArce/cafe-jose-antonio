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
      className="relative flex h-11 shrink-0 items-center gap-2 rounded-full px-2.5 text-[0.875rem] font-semibold text-cafe no-underline hover:bg-crema-2"
    >
      <IconCart className="h-6 w-6 text-cafe" />
      <span aria-hidden className="hidden 2xl:inline">Mi pedido</span>
      {count > 0 && (
        <span aria-hidden className="grid h-5 min-w-5 place-items-center rounded-full bg-dorado px-1 text-[0.75rem] font-bold leading-none text-cafe tnum max-2xl:absolute max-2xl:right-0 max-2xl:top-0.5">
          {count}
        </span>
      )}
    </Link>
  );
}
