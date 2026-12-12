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

// Cream band with logo, motto, socials and WhatsApp beside the shop's map
// (there is no contact page); a dark brown bar with legal links below.
// `compact` leaves out the first part: only the section and legal links.
export function V1Footer({ compact = false }: { compact?: boolean }) {
  return (
    <footer>
      <div className="border-t border-kraft bg-crema-2">
        {!compact && (
          <div className="v1-wrap grid gap-8 py-10 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-14">
            <div className="min-w-0">
              <Wordmark size="lg" />
              <p className="mt-6 text-balance font-brush text-[1.75rem] leading-tight text-cafe sm:text-[2rem]">Tradición peruana que nos une</p>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-cafe-3">
                {business.address} ·{" "}
                <a href={business.mapsUrl} target="_blank" rel="noopener" className="font-semibold text-cafe underline decoration-dorado decoration-2 underline-offset-[0.25em]">Cómo llegar</a>
                <br />
                {hoursLine}
              </p>
              <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-5">
                <div>
                  <p className="text-[0.8125rem] font-bold text-cafe">Síguenos en:</p>
                  <ul className="mt-1.5 flex gap-2">
                    {socials.map(({ href, label, Icon }) => (
                      <li key={label}>
                        <a href={href} target="_blank" rel="noopener" aria-label={`${label} (se abre en otra pestaña)`} className="grid h-11 w-11 place-items-center rounded-full bg-marca text-crema transition-colors hover:bg-dorado hover:text-cafe">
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
            <div className="v1-card h-64 min-w-0 overflow-hidden sm:h-72 lg:h-80">
              <iframe title={`Mapa: ${business.address}`} src={business.mapsEmbed} loading="lazy" className="block h-full w-full border-0" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          </div>
        )}
        <nav aria-label="Secciones del sitio" className={`v1-wrap ${compact ? "py-6" : "pb-8"}`}>
          <ul className={`flex flex-wrap justify-center gap-x-5 gap-y-1 text-[0.875rem] ${compact ? "" : "border-t border-kraft pt-5"}`}>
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
        </div>
      </div>
    </footer>
  );
}
