import Link from "next/link";
import { business, dayNames, openingHours } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";
import { sections, Wordmark } from "./header";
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

const link = "inline-block py-1 text-crema/85 no-underline hover:text-crema hover:underline";

// Footer as in the mock-up: cream band with logo, motto, socials and
// WhatsApp; a dark brown bar with legal links below.
export function V1Footer() {
  return (
    <footer>
      <div className="border-t border-kraft bg-crema-2">
        <div className="v1-wrap grid items-center gap-8 py-10 md:grid-cols-[auto_1fr_auto] md:gap-10 lg:py-12">
          <Wordmark size="lg" />
          <div className="min-w-0 md:text-center">
            <p className="font-brush text-[1.75rem] leading-tight text-cafe sm:text-[2rem]">Tradición peruana que nos une</p>
            <p className="mt-2 text-[0.875rem] text-cafe-3">
              {business.address} · {hoursLine} ·{" "}
              <a href={business.mapsUrl} target="_blank" rel="noopener" className="font-semibold text-cafe underline decoration-dorado decoration-2 underline-offset-[0.25em]">Ver en el mapa</a>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <div>
              <p className="text-[0.8125rem] font-bold text-cafe">Síguenos en:</p>
              <ul className="mt-1.5 flex gap-1.5">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener" aria-label={`${label} (se abre en otra pestaña)`} className="grid h-10 w-10 place-items-center rounded-full bg-marca text-crema transition-colors hover:bg-dorado hover:text-cafe">
                      <Icon className="h-5 w-5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <a href={whatsappLink()} target="_blank" rel="noopener" className="v1-btn v1-btn-wa">
              <IconWhatsApp className="h-5 w-5" /> WhatsApp <span className="tnum font-semibold opacity-90">{business.phoneDisplay}</span>
            </a>
          </div>
        </div>
        <nav aria-label="Secciones del sitio" className="v1-wrap pb-8">
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 border-t border-kraft pt-5 text-[0.875rem]">
            {sections.map((s) => (
              <li key={s.href}><Link href={s.href} className="inline-block py-1 font-semibold text-cafe-2 no-underline hover:text-cafe hover:underline">{s.label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="bg-marca text-crema">
        <div className="v1-wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4 text-[0.8125rem]">
          <p className="text-crema/85">© 2026 Agroindustrias José Antonio. Todos los derechos reservados.</p>
          <p className="flex flex-wrap gap-2">
            <Link href="/terminos" className={link}>Términos y Condiciones</Link>
            <span aria-hidden className="py-1 text-crema/50">|</span>
            <Link href="/privacidad" className={link}>Política de Privacidad</Link>
          </p>
          <p className="w-full text-[0.75rem] text-crema/75">Prototipo · precios referenciales por confirmar</p>
        </div>
      </div>
    </footer>
  );
}
