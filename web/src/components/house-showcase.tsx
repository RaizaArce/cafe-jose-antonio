import Image from "next/image";
import { bebidasDestacadas, formatPEN } from "@/data/site";

// "De la casa": the house drinks as a window display on the espresso sheet.
// Even items drop half a step on wide screens so the row has rhythm; each
// photo sits on a ruled caption plate in the cupping-sheet vocabulary.
export function HouseShowcase() {
  return (
    <div className="@container bg-night px-4 pt-8 pb-10 text-paper sm:px-8 sm:pt-10 sm:pb-14">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p className="font-display text-[0.8125rem] font-medium uppercase tracking-[0.16em] text-paper/75">
          De la casa · lo más pedido
        </p>
        <p className="font-script text-[1.5rem] leading-none text-yellow">hechos aquí, en Torres Paz 792</p>
      </div>
      <ul aria-label="Bebidas y acompañamientos de la casa" className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 @[48rem]:grid-cols-4 @[48rem]:gap-x-6">
        {bebidasDestacadas.map((b, i) => (
          <li key={b.name} className={`group ${i % 2 ? "@[48rem]:translate-y-10" : ""}`}>
            <div className="relative aspect-[3/4] overflow-hidden">
              <Image
                src={b.image}
                alt={`${b.name}, ${b.note}`}
                fill
                quality={88}
                sizes="(min-width: 1280px) 22rem, (min-width: 768px) 24vw, 48vw"
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
              <span className="tabular absolute top-3 left-3 bg-paper px-2.5 py-1 font-display text-[1rem] font-bold leading-none text-ink">
                {formatPEN(b.price)}
              </span>
            </div>
            <div className="border-b border-paper/30 pt-3 pb-3">
              <p className="font-display text-[0.75rem] font-medium uppercase tracking-[0.16em] text-paper/65">{b.kind}</p>
              <h3 className="mt-1 font-display text-[1.35rem] font-bold uppercase leading-none tracking-[0.04em]">{b.name}</h3>
              <p className="mt-1.5 font-script text-[1.25rem] leading-tight text-yellow">{b.note}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
