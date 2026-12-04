import Image from "next/image";
import Link from "next/link";
import { business, dayNames, openingHours } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";
import { sections } from "./header";
import { IconFacebook, IconInstagram, IconTikTok, IconWhatsApp } from "./icons";

// Footer after the engineer's mock-up: logo, motto in brush lettering,
// social icons and WhatsApp button; legal line at the bottom.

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

export function V1Footer() {
  return (
    <footer id="contacto" className="bg-crema-2 text-cafe">
      <div className="border-t-4 border-dorado">
        <div className="mx-auto grid max-w-[84rem] items-center gap-8 px-4 py-9 sm:px-8 md:grid-cols-[auto_1fr_auto]">
          <Link href="/" className="flex items-center gap-3 no-underline">
            <span className="relative block h-16 w-16 shrink-0 overflow-hidden rounded-md bg-dorado">
              <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized className="object-cover" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-[0.68rem] font-bold tracking-[0.22em] text-cafe-2">CAFÉ &amp; CACAO</span>
              <span className="mt-1 flex items-baseline gap-1.5">
                <span className="font-display text-[1.8rem] font-bold leading-none text-dorado-2">JOSÉ</span>
                <span className="font-script text-[1.7rem] font-bold leading-none text-cafe">Antonio</span>
              </span>
            </span>
          </Link>

          <p className="font-brush text-[clamp(1.4rem,2.6vw,1.9rem)] leading-snug text-cafe md:text-center">
            Tradición peruana que nos une
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <div>
              <p className="text-[0.95rem] font-bold">Síguenos en:</p>
              <ul className="mt-2 flex gap-3">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener"
                      aria-label={`${label} (se abre en otra pestaña)`}
                      className="grid h-10 w-10 place-items-center rounded-full bg-cafe text-crema transition-colors hover:bg-dorado-2"
                    >
                      <Icon className="h-5 w-5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <a href={whatsappLink()} target="_blank" rel="noopener" className="v1-btn bg-[#25d366] text-white hover:bg-[#1eb457]">
              <IconWhatsApp className="h-5 w-5" /> WhatsApp
            </a>
          </div>
        </div>

        <div className="mx-auto grid max-w-[84rem] gap-x-8 gap-y-2 border-t border-kraft px-4 py-5 text-[0.95rem] text-cafe-2 sm:px-8 md:grid-cols-[1fr_auto]">
          <p>
            {business.address} · {hoursLine} ·{" "}
            <a href={business.mapsUrl} target="_blank" rel="noopener" className="text-cafe underline">Ver en el mapa</a>
          </p>
          <nav aria-label="Secciones del sitio">
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {sections.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} className="text-cafe-2 no-underline hover:text-cafe hover:underline">{s.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="bg-cafe text-crema/80">
        <div className="mx-auto flex max-w-[84rem] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3.5 text-[0.88rem] sm:px-8">
          <p>© 2026 Agroindustrias José Antonio. Todos los derechos reservados.</p>
          <p className="flex gap-3">
            <Link href="/terminos" className="text-crema/85 no-underline hover:text-crema hover:underline">Términos y Condiciones</Link>
            <span aria-hidden>|</span>
            <Link href="/privacidad" className="text-crema/85 no-underline hover:text-crema hover:underline">Política de Privacidad</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
