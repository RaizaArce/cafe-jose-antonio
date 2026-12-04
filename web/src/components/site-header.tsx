"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-context";
import { features } from "@/lib/features";
import { whatsappLink } from "@/lib/whatsapp";

const allNav = [
  { href: "/#cafe", label: "Café" },
  { href: "/#historia", label: "Historia" },
  { href: "/#cacao", label: "Cacao" },
  { href: "/#carta", label: "Carta", show: features.menu },
  { href: "/regalos", label: "Regalos", show: features.gifts },
  { href: "/#preparaciones", label: "Preparaciones" },
  { href: "/#visitanos", label: "Visítanos" },
];
const nav = allNav.filter((n) => n.show !== false);

export function SiteHeader() {
  const cart = useCart();

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper/95 backdrop-blur-[2px]">
      <div className="mx-auto flex max-w-[90rem] items-center gap-4 px-4 py-2.5 sm:px-8 lg:gap-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Café & Cacao José Antonio, inicio">
          <span className="relative block h-11 w-11 shrink-0 overflow-hidden border-2 border-ink bg-yellow sm:h-12 sm:w-12">
            <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized className="object-cover" priority />
          </span>
        </Link>

        <nav aria-label="Secciones" className="ml-auto hidden lg:block">
          <ul className="flex gap-7">
            {nav.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  className="font-display text-[0.9rem] font-medium uppercase tracking-[0.14em] text-ink-soft no-underline hover:text-ink"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {features.shop ? (
        <button
          type="button"
          onClick={cart.open}
          className="ml-auto inline-flex min-h-11 items-center gap-2.5 border-2 border-ink px-3.5 font-display text-[0.9rem] font-medium uppercase tracking-[0.12em] text-ink hover:bg-ink hover:text-paper lg:ml-0"
        >
          Pedido
          <span
            className="tabular inline-grid min-w-6 place-items-center bg-ink px-1.5 py-0.5 text-[0.85rem] text-paper"
            aria-label={`${cart.count} productos`}
          >
            {cart.count}
          </span>
        </button>
        ) : (
          <a
            href={whatsappLink("¡Hola! Quiero hacer una consulta.")}
            target="_blank"
            rel="noopener"
            className="ml-auto inline-flex min-h-11 items-center border-2 border-ink bg-ink px-3.5 font-display text-[0.9rem] font-medium uppercase tracking-[0.12em] text-paper no-underline hover:bg-roast lg:ml-0"
          >
            <span className="sm:hidden">WhatsApp</span>
            <span className="hidden sm:inline">Comprar por WhatsApp</span>
          </a>
        )}
      </div>
    </header>
  );
}
