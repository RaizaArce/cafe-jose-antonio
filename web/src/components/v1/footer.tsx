import Image from "next/image";
import { business, dayNames, openingHours } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";
import { sections } from "./header";

const hoursLine = (() => {
  const open = [1, 2, 3, 4, 5, 6, 7].filter((d) => openingHours[d].length);
  const first = openingHours[open[0]].map(([a, b]) => `${a}–${b}`).join(" y ");
  return `${dayNames[open[0]]} a ${dayNames[open[open.length - 1]].toLowerCase()}, ${first}`;
})();

export function V1Footer() {
  return (
    <footer id="contacto" className="bg-cafe text-crema">
      <div className="mx-auto grid max-w-[84rem] gap-10 px-4 py-12 sm:px-8 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-md bg-dorado">
              <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized className="object-cover" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-[0.68rem] font-bold tracking-[0.22em] text-crema/80">CAFÉ &amp; CACAO</span>
              <span className="mt-1 flex items-baseline gap-1.5">
                <span className="font-display text-[1.6rem] font-bold leading-none text-dorado">JOSÉ</span>
                <span className="font-script text-[1.55rem] font-bold leading-none">Antonio</span>
              </span>
            </span>
          </div>
          <p className="mt-4 font-brush text-[1.35rem] leading-snug text-dorado">{business.slogan}</p>
        </div>

        <div>
          <h2 className="v1-eyebrow text-dorado">Visítanos</h2>
          <p className="mt-3 text-crema/90">{business.address}</p>
          <p className="text-crema/90">{hoursLine}</p>
          <a href={business.mapsUrl} target="_blank" rel="noopener" className="mt-2 inline-block text-crema underline">
            Ver en el mapa
          </a>
        </div>

        <div>
          <h2 className="v1-eyebrow text-dorado">Escríbenos</h2>
          <p className="mt-3 text-crema/90">
            WhatsApp y teléfono{" "}
            <a href={whatsappLink()} target="_blank" rel="noopener" className="whitespace-nowrap text-crema underline">
              {business.phoneDisplay}
            </a>
          </p>
          <p className="mt-3 flex gap-4">
            <a href={business.instagram} target="_blank" rel="noopener" className="text-crema underline">
              Instagram
            </a>
            <a href={business.facebook} target="_blank" rel="noopener" className="text-crema underline">
              Facebook
            </a>
          </p>
        </div>

        <nav aria-label="Secciones del sitio">
          <h2 className="v1-eyebrow text-dorado">Secciones</h2>
          <ul className="mt-3 space-y-1">
            {sections.map((s) => (
              <li key={s.href}>
                <a href={s.href} className="text-crema/90 no-underline hover:text-crema hover:underline">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="border-t border-crema/15 px-4 py-4 text-center text-[0.9rem] text-crema/70">
        © 2026 Agroindustrias José Antonio · Café y Cacao José Antonio · Chiclayo, Perú
      </p>
    </footer>
  );
}
