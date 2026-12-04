import Image from "next/image";
import Link from "next/link";
import { whatsappLink } from "@/lib/whatsapp";
import { IconWhatsApp } from "./icons";

// The six sections of the specification. Until each one has its own page
// (phases 3 to 5) the links land on the matching block of the home page.
export const sections = [
  { href: "/", label: "Inicio" },
  { href: "/#historia", label: "Nuestra historia" },
  { href: "/#productos", label: "Tienda" },
  { href: "/#cultura", label: "Cultura del café y cacao" },
  { href: "/#asistente", label: "Asistente" },
  { href: "/#contacto", label: "Contacto" },
];

function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-3 text-cafe no-underline" aria-label="Café & Cacao José Antonio, inicio">
      <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-md bg-dorado sm:h-14 sm:w-14">
        <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized priority className="object-cover" />
      </span>
      <span className="hidden leading-none min-[25rem]:block">
        <span className="block font-display text-[0.68rem] font-bold tracking-[0.22em] text-cafe-2">CAFÉ &amp; CACAO</span>
        <span className="mt-1 flex items-baseline gap-1.5">
          <span className="font-display text-[1.55rem] font-bold leading-none text-dorado-2">JOSÉ</span>
          <span className="font-script text-[1.5rem] font-bold leading-none">Antonio</span>
        </span>
      </span>
    </Link>
  );
}

export function V1Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-kraft bg-crema/95 backdrop-blur-[3px]">
      <div className="mx-auto flex max-w-[84rem] items-center gap-4 px-4 py-2.5 sm:px-8">
        <Wordmark />

        <nav aria-label="Secciones" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {sections.map((s) => (
              <li key={s.href}>
                <a href={s.href} className="rounded-full px-3 py-2 text-[0.98rem] font-medium text-cafe-2 no-underline hover:bg-crema-2 hover:text-cafe">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href={whatsappLink("¡Hola! Quiero hacer una consulta.")}
          target="_blank"
          rel="noopener"
          aria-label="Comprar por WhatsApp"
          className="v1-btn v1-btn-wa ml-auto px-3.5 text-[0.95rem] min-[25rem]:px-4 xl:ml-2"
        >
          <IconWhatsApp className="h-5 w-5" />
          <span aria-hidden className="hidden sm:inline">Comprar por WhatsApp</span>
          <span aria-hidden className="hidden min-[25rem]:inline sm:hidden">WhatsApp</span>
        </a>

        {/* Small screens: a native disclosure, works without JavaScript. */}
        <details className="group relative xl:hidden">
          <summary className="grid h-11 w-11 cursor-pointer list-none place-items-center rounded-full border border-kraft text-cafe [&::-webkit-details-marker]:hidden">
            <span className="sr-only">Menú</span>
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M4 7h16M4 12h16M4 17h16" className="group-open:hidden" />
              <path d="M6 6l12 12M18 6 6 18" className="hidden group-open:block" />
            </svg>
          </summary>
          <nav aria-label="Secciones" className="v1-card absolute right-0 mt-2 w-[min(18rem,calc(100vw-2rem))] p-2 shadow-[0_10px_30px_-12px_rgb(61_34_17/0.35)]">
            <ul>
              {sections.map((s) => (
                <li key={s.href}>
                  <a href={s.href} className="block rounded-md px-3 py-3 text-[1.05rem] font-medium text-cafe no-underline hover:bg-crema-2">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </details>
      </div>
    </header>
  );
}
