import Image from "next/image";
import Link from "next/link";
import { business, dayNames, openingHours } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";
import { sections } from "./header";
import { IconFacebook, IconInstagram, IconTikTok, IconWhatsApp } from "./icons";

const hoursLine = (() => {
  const open = [1, 2, 3, 4, 5, 6, 7].filter((d) => openingHours[d].length);
  const first = openingHours[open[0]].map(([a, b]) => `${a}–${b}`).join(" y ");
  return `${dayNames[open[0]]} a ${dayNames[open[open.length - 1]].toLowerCase()}, ${first}`;
})();

const socials = [
  { href: business.facebook, label: "Facebook", Icon: IconFacebook },
  { href: business.instagram, label: "Instagram", Icon: IconInstagram },
  { href: business.tiktok, label: "TikTok", Icon: IconTikTok },
];

const heading = "text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-crema/60";
const link = "inline-block py-1 text-crema/85 no-underline hover:text-crema hover:underline";

export function V1Footer() {
  return (
    <footer className="bg-cafe text-crema">
      <div className="v1-wrap grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr] lg:py-20">
        <div>
          <Link href="/" className="flex items-center gap-3 text-crema no-underline" aria-label="Café & Cacao José Antonio, inicio">
            <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-[4px] bg-logo">
              <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized className="object-cover" />
            </span>
            <span className="leading-none">
              <span className="block font-serif text-[1.375rem] font-semibold">José Antonio</span>
              <span className="mt-1 block text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-crema/70">Café &amp; Cacao</span>
            </span>
          </Link>
          <p className="mt-6 max-w-[22ch] font-serif text-[1.375rem] italic leading-snug text-crema/90">Tradición peruana que nos une</p>
        </div>

        <nav aria-label="Secciones del sitio">
          <p className={heading}>Secciones</p>
          <ul className="mt-4 space-y-0.5 text-[0.9375rem]">
            {sections.map((s) => (
              <li key={s.href}><Link href={s.href} className={link}>{s.label}</Link></li>
            ))}
          </ul>
        </nav>

        <div className="text-[0.9375rem]">
          <p className={heading}>Visítanos</p>
          <address className="mt-4 not-italic leading-relaxed text-crema/85">{business.address}</address>
          <p className="mt-2 text-crema/85">{hoursLine}</p>
          <p className="mt-2 tnum text-crema/85">WhatsApp {business.phoneDisplay}</p>
          <a href={business.mapsUrl} target="_blank" rel="noopener" className={`mt-3 inline-block underline ${link}`}>Ver en el mapa</a>
        </div>

        <div>
          <p className={heading}>Síguenos</p>
          <ul className="mt-4 flex gap-4">
            {socials.map(({ href, label, Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener" aria-label={`${label} (se abre en otra pestaña)`} className="grid h-10 w-10 place-items-center text-crema/85 hover:text-dorado">
                  <Icon className="h-6 w-6" />
                </a>
              </li>
            ))}
          </ul>
          <a href={whatsappLink()} target="_blank" rel="noopener" className="v1-btn v1-btn-wa mt-6">
            <IconWhatsApp className="h-5 w-5" /> WhatsApp
          </a>
        </div>
      </div>

      <div className="border-t border-crema/15">
        <div className="v1-wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5 text-[0.875rem] text-crema/70">
          <p>© 2026 Agroindustrias José Antonio. Todos los derechos reservados.</p>
          <p className="flex flex-wrap gap-3">
            <Link href="/terminos" className={link}>Términos y Condiciones</Link>
            <span aria-hidden>|</span>
            <Link href="/privacidad" className={link}>Política de Privacidad</Link>
          </p>
          <p className="w-full text-[0.8125rem] text-crema/55">Prototipo · precios referenciales por confirmar</p>
        </div>
      </div>
    </footer>
  );
}
