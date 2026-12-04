import Image from "next/image";
import type { PublicProduct } from "@/lib/catalog";
import { AddToOrder } from "./add-to-order";
import { priceLine } from "./price";

// Framing per photo (they are phone shots with different backgrounds).
const focus: Record<string, string> = {
  clasico: "50% 60%",
  gourmet: "50% 60%",
  premium: "50% 60%",
};

const categoryNames: Record<string, string> = { cafe: "Café", cacao: "Cacao", chocolate: "Chocolate", otros: "Otros" };

export function ProductCard({ p }: { p: PublicProduct }) {
  const { text, from } = priceLine(p);
  const href = `/tienda/${p.id}`;
  return (
    <li className="flex min-w-0 flex-col">
      <a href={href} className="group relative block aspect-[4/5] overflow-hidden bg-crema-2" tabIndex={-1} aria-hidden>
        {p.image ? (
          <Image
            src={p.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 22rem, 50vw"
            className="v1-grade object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            style={{ objectPosition: focus[p.id] ?? "50% 50%" }}
          />
        ) : (
          <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized className="object-contain p-[22%] opacity-15 grayscale" />
        )}
      </a>
      <div className="flex flex-1 flex-col pt-4">
        <p className="v1-eyebrow">{p.category ? categoryNames[p.category] : "Producto"}</p>
        <h3 className="mt-1.5 line-clamp-2 font-serif text-[1.125rem] font-semibold leading-snug sm:text-[1.25rem]">
          <a href={href} className="text-cafe no-underline hover:underline">{p.name}</a>
        </h3>
        <p className="mt-1 line-clamp-1 text-[0.875rem] text-cafe-3">{p.presentations.map((s) => s.label).join(" · ")}</p>
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pt-3">
          <p className="tnum text-[1rem] font-semibold">
            {text}
            {from && !from.priceValidated && <span className="ml-1.5 text-[0.8125rem] font-normal text-cafe-3">referencial</span>}
          </p>
          {p.available ? (
            <AddToOrder
              item={{ productId: p.id, name: p.name, presentation: from?.label ?? p.presentations[0]?.label, priceCents: from?.priceCents ?? null, image: p.image }}
              label="Agregar +"
              icon={false}
              className="min-h-11 text-[0.9375rem] font-semibold text-cafe underline decoration-dorado decoration-[1.5px] underline-offset-[0.3em] hover:text-dorado-2"
            />
          ) : (
            <span className="text-[0.875rem] font-semibold text-agotado">Agotado</span>
          )}
        </div>
      </div>
    </li>
  );
}
