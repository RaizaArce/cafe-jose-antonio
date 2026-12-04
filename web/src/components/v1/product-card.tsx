import Image from "next/image";
import type { PublicProduct } from "@/lib/catalog";
import { AddToOrder } from "./add-to-order";
import { priceLine } from "./price";

export function ProductCard({ p }: { p: PublicProduct }) {
  const { text, from } = priceLine(p);
  const href = `/tienda/${p.id}`;
  return (
    <li className="v1-card flex flex-col overflow-hidden">
      <a href={href} className="relative block aspect-[4/5] overflow-hidden bg-crema-2" tabIndex={-1} aria-hidden>
        {p.image ? (
          <Image src={p.image} alt="" fill sizes="(min-width: 1024px) 20rem, (min-width: 480px) 45vw, 100vw" className="v1-grade object-cover" />
        ) : (
          <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized className="object-contain p-12 opacity-15" />
        )}
        {!p.available && (
          <span className="absolute left-2 top-2 rounded bg-cafe px-2 py-0.5 text-[0.8rem] font-bold text-crema">Agotado</span>
        )}
      </a>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 min-h-[2.75em] text-[1.1rem] font-bold leading-snug">
          <a href={href} className="text-cafe no-underline hover:underline">{p.name}</a>
        </h3>
        <p className="mt-1 line-clamp-1 text-[0.92rem] text-cafe-3">{p.presentations.map((s) => s.label).join(" · ")}</p>
        <p className="mt-2 text-[1.15rem] font-bold tabular">
          {text}
          {from && !from.priceValidated && <span className="ml-2 align-middle text-[0.8rem] font-medium text-cafe-3">referencial</span>}
        </p>
        <div className="mt-auto pt-4">
          {p.available ? (
            <AddToOrder
              item={{ productId: p.id, name: p.name, presentation: from?.label ?? p.presentations[0]?.label, priceCents: from?.priceCents ?? null, image: p.image }}
              className="v1-btn v1-btn-wa w-full justify-center px-3 text-[0.95rem]"
            />
          ) : (
            <a href={href} className="v1-btn v1-btn-linea w-full justify-center text-cafe">Ver detalle</a>
          )}
        </div>
      </div>
    </li>
  );
}
