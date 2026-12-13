import Image from "next/image";
import Link from "next/link";
import { whatsappLink } from "@/lib/whatsapp";
import { IconWhatsApp } from "./icons";
import { CartButton } from "./cart-button";
import { NavLinks, NavList } from "./nav-links";
import { Notice } from "./notice";
import { Suspense } from "react";

export { sections } from "./sections";

// Logo as in the engineer's mock-up: portrait, "CAFÉ & CACAO", a large
// mustard "JOSÉ" and a handwritten "Antonio".
export function Wordmark({ light, size = "md" }: { light?: boolean; size?: "md" | "lg" }) {
  const lg = size === "lg";
  return (
    <Link href="/" className={`flex shrink-0 items-center gap-2.5 no-underline lg:gap-3.5 ${light ? "text-crema" : "text-cafe"}`} aria-label="Café & Cacao José Antonio, inicio">
      <span className={`relative block shrink-0 overflow-hidden rounded-[0.625rem] bg-logo shadow-[0_1px_2px_rgb(46_26_13/0.2)] ${lg ? "h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem]" : "h-14 w-14 max-[359px]:h-11 max-[359px]:w-11 sm:h-[4.5rem] sm:w-[4.5rem] lg:h-[5.5rem] lg:w-[5.5rem]"}`}>
        <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized priority className="object-cover" />
      </span>
      <span className="whitespace-nowrap leading-none">
        <span className={`block text-[0.625rem] font-bold uppercase tracking-[0.18em] max-[359px]:text-[0.5rem] lg:text-[0.75rem] ${light ? "text-crema/80" : "text-cafe-2"}`}>Café &amp; Cacao</span>
        <span className={`block font-serif font-extrabold tracking-[0.02em] text-dorado ${lg ? "text-[2rem]" : "text-[1.75rem] max-[359px]:text-[1.375rem] sm:text-[2.25rem] lg:text-[2.75rem]"}`} style={{ lineHeight: 0.95 }}>JOSÉ</span>
        <span className={`-mt-0.5 block font-brush ${light ? "text-crema" : "text-cafe"} ${lg ? "text-[1.375rem]" : "text-[1.25rem] sm:text-[1.5rem] lg:text-[1.75rem]"}`} style={{ lineHeight: 1 }}>Antonio</span>
      </span>
    </Link>
  );
}

export function V1Header() {
  return (
    <>
    <Suspense fallback={null}><Notice /></Suspense>
    <header className="sticky top-0 z-30 border-b border-kraft/80 bg-crema/95 shadow-[0_2px_12px_-6px_rgb(46_26_13/0.18)] backdrop-blur supports-[backdrop-filter]:bg-crema/90">
      <div className="v1-wrap flex min-h-[5rem] items-center gap-3 py-2 max-[359px]:gap-1.5 sm:min-h-[6rem] lg:min-h-[7.25rem]">
        <Wordmark />

        <nav aria-label="Secciones" className="ml-auto hidden xl:block">
          <Suspense fallback={<NavList path="" />}><NavLinks /></Suspense>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2 xl:ml-3">
          <a
            href={whatsappLink("¡Hola! Quiero hacer una consulta.")}
            target="_blank"
            rel="noopener"
            aria-label="Comprar por WhatsApp (se abre en otra pestaña)"
            className="v1-btn v1-btn-wa h-11 min-h-0 w-11 px-0 sm:w-auto sm:px-4"
          >
            <IconWhatsApp className="h-5 w-5 shrink-0" />
            <span aria-hidden className="hidden text-left text-[0.8125rem] leading-[1.1] sm:inline">Comprar por<br />WhatsApp</span>
          </a>
          <CartButton />

          {/* Small screens: a native disclosure, works without JavaScript. */}
          <details className="group relative xl:hidden">
            <summary className="grid h-11 w-11 cursor-pointer list-none place-items-center rounded-full text-cafe hover:bg-crema-2 [&::-webkit-details-marker]:hidden">
              <span className="sr-only">Menú</span>
              <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" className="group-open:hidden" />
                <path d="M6 6l12 12M18 6 6 18" className="hidden group-open:block" />
              </svg>
            </summary>
            <nav aria-label="Secciones (menú)" className="absolute right-0 mt-3 w-[min(18rem,calc(100vw-2.5rem))] rounded-2xl border border-kraft bg-white p-2 shadow-[0_16px_40px_-16px_rgb(46_26_13/0.4)]">
              <Suspense fallback={<NavList mobile path="" />}><NavLinks mobile /></Suspense>
            </nav>
          </details>
        </div>
      </div>
    </header>
    </>
  );
}
