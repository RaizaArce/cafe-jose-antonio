import Image from "next/image";
import type { PublicProduct } from "@/lib/catalog";
import { AddToOrder } from "./add-to-order";
import { priceLine } from "./price";

/** Background-removed product photos (transparent WebP) are shown whole. */
export const isCutout = (src: string | null) => !!src?.startsWith("/img/recorte/");

// Framing per photo (they are phone shots with different backgrounds).
const focus: Record<string, string> = {
  clasico: "50% 60%",
  gourmet: "50% 60%",
  premium: "50% 60%",
};

const optionNames: Record<string, string> = { grano: "En grano", molido: "Molido" };
const categoryNames: Record<string, string> = { cafe: "Café", cacao: "Cacao", chocolate: "Chocolate", otros: "Otros" };

export function ProductCard({ p }: { p: PublicProduct }) {
  const { text, from, size } = priceLine(p);
  const href = `/tienda/${p.id}`;
  const cut = isCutout(p.image);
  return (
    <li className="v1-card group/card flex min-w-0 flex-col overflow-hidden transition-shadow hover:shadow-[0_2px_4px_rgb(46_26_13/0.06),0_16px_32px_-14px_rgb(46_26_13/0.28)]">
      <a href={href} className={`group relative block aspect-square overflow-hidden ${cut ? "bg-[#fbf7f1]" : "bg-crema-2"}`} tabIndex={-1} aria-hidden>
        {p.image ? (
          <Image
            src={p.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 18rem, (min-width: 768px) 33vw, 50vw"
            className={
              cut
                ? "object-contain p-[5%] drop-shadow-[0_10px_12px_rgb(46_26_13/0.22)] transition-transform duration-500 group-hover:scale-[1.04]"
                : "v1-grade object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            }
            style={cut ? undefined : { objectPosition: focus[p.id] ?? "50% 50%" }}
          />
        ) : (
          <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized className="object-contain p-[22%] opacity-15 grayscale" />
        )}
      </a>
      <div className="flex flex-1 flex-col p-3 text-center sm:p-4">
        <p className="v1-eyebrow text-[0.6875rem]">{p.category ? categoryNames[p.category] : "Producto"}</p>
        <h3 className="mt-1 text-pretty hyphens-auto font-serif text-[0.9375rem] font-bold leading-snug sm:text-[1.0625rem]">
          <a href={href} title={p.name} className="line-clamp-4 text-cafe no-underline [overflow-wrap:anywhere] hover:underline">{p.name}</a>
        </h3>
        <p className="mt-0.5 line-clamp-2 text-[0.8125rem] text-cafe-3">{p.presentations.map((s) => s.label).join(" · ")}</p>
        <p className="tnum mt-2 text-[1.0625rem] font-extrabold text-cafe">
          {text}
          {from && !from.priceValidated && <span className="ml-1.5 text-[0.75rem] font-medium text-cafe-3">referencial</span>}
        </p>
        <div className="mt-auto pt-3">
          {p.available && p.options.length > 1 ? (
            <a href={href} aria-label={`Elegir molienda de ${p.name}`} className="v1-btn v1-btn-wa v1-btn-sm w-full px-2 text-[0.8125rem]">Elegir molienda</a>
          ) : p.available ? (
            <AddToOrder
              item={{ productId: p.id, name: p.name, presentation: size?.label, option: p.options[0] && (optionNames[p.options[0]] ?? p.options[0]), priceCents: size?.priceCents ?? null, image: p.image }}
              label="Agregar al WhatsApp"
              icon={false}
              className="v1-btn v1-btn-wa v1-btn-sm w-full px-2 text-[0.8125rem]"
            />
          ) : (
            <span className="inline-flex min-h-10 items-center text-[0.875rem] font-semibold text-agotado">Agotado</span>
          )}
        </div>
      </div>
    </li>
  );
}
