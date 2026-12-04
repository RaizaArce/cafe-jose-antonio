import Image from "next/image";
import Link from "next/link";
import { whatsappLink } from "@/lib/whatsapp";
import { IconWhatsApp } from "./icons";
import { CartButton } from "./cart-button";
import { NavLinks, NavList } from "./nav-links";
import { Suspense } from "react";

export { sections } from "./sections";

export function Wordmark({ light }: { light?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-3 no-underline ${light ? "text-crema" : "text-cafe"}`} aria-label="Café & Cacao José Antonio, inicio">
      <span className="relative block h-11 w-11 shrink-0 overflow-hidden rounded-[4px] bg-logo">
        <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized priority className="object-cover" />
      </span>
      <span className={`whitespace-nowrap leading-none ${light ? "" : "max-[22.5rem]:sr-only"}`}>
        <span className="block font-serif text-[1.125rem] sm:text-[1.25rem] font-semibold tracking-[-0.01em]">José Antonio</span>
        <span className={`mt-1 block text-[0.6875rem] font-semibold uppercase tracking-[0.14em] ${light ? "text-crema/70" : "text-cafe-3"}`}>Café &amp; Cacao</span>
      </span>
    </Link>
  );
}

export function V1Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-kraft bg-crema">
      <div className="v1-wrap flex min-h-[4.5rem] items-center gap-3">
        <Wordmark />

        <nav aria-label="Secciones" className="ml-auto hidden xl:block">
          <Suspense fallback={<NavList path="" />}><NavLinks /></Suspense>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-4">
          <CartButton />
          <a
            href={whatsappLink("¡Hola! Quiero hacer una consulta.")}
            target="_blank"
            rel="noopener"
            aria-label="Escríbenos por WhatsApp (se abre en otra pestaña)"
            className="v1-btn v1-btn-wa h-11 min-h-0 w-11 px-0 lg:w-auto lg:px-4"
          >
            <IconWhatsApp className="h-5 w-5 shrink-0" />
            <span aria-hidden className="hidden lg:inline">WhatsApp</span>
          </a>

          {/* Small screens: a native disclosure, works without JavaScript. */}
          <details className="group relative xl:hidden">
            <summary className="grid h-11 w-11 cursor-pointer list-none place-items-center rounded-[4px] text-cafe hover:bg-crema-2 [&::-webkit-details-marker]:hidden">
              <span className="sr-only">Menú</span>
              <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" className="group-open:hidden" />
                <path d="M6 6l12 12M18 6 6 18" className="hidden group-open:block" />
              </svg>
            </summary>
            <nav aria-label="Secciones (menú)" className="absolute right-0 mt-3 w-[min(18rem,calc(100vw-2.5rem))] rounded-[4px] border border-kraft bg-crema p-2 shadow-[0_12px_32px_-16px_rgb(42_26_16/0.35)]">
              <Suspense fallback={<NavList mobile path="" />}><NavLinks mobile /></Suspense>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
