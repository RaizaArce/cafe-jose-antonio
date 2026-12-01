"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { PenCheck, PenCircle } from "@/components/pen";
import { formatPEN, type Coffee, type Grind } from "@/data/site";

export function CoffeeRow({ coffee }: { coffee: Coffee }) {
  const { add } = useCart();
  const [grind, setGrind] = useState<Grind>(coffee.grinds[0]);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const groupId = useId();

  useEffect(() => () => clearTimeout(timer.current), []);

  function onAdd() {
    add({
      key: `${coffee.id}:${grind}`,
      productId: coffee.id,
      name: `Café ${coffee.name} ${coffee.weight}`,
      option: grind === "grano" ? "En grano" : "Molido",
      unitPrice: coffee.price,
    });
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2200);
  }

  return (
    <li
      data-marked={added}
      className="group rule-b grid grid-cols-[3.25rem_1fr_auto] items-center gap-x-4 gap-y-3 py-4 @[38rem]:grid-cols-[3.75rem_1fr_auto_auto] @[38rem]:gap-x-6 lg:py-5"
    >
      <div className="relative row-span-2 h-[5.5rem] w-[3.25rem] overflow-hidden border border-ink/70 bg-paper-deep @[38rem]:row-span-1 @[38rem]:h-[6.25rem] @[38rem]:w-[3.75rem]">
        <Image
          src={coffee.image}
          alt={`Bolsa de café ${coffee.name}`}
          fill
          quality={92}
          sizes="60px"
          className="object-cover"
        />
      </div>

      <div className="min-w-0">
        <h3 className="relative inline-block font-display text-[1.6rem] font-bold leading-none tracking-[0.01em] text-ink @[38rem]:text-[1.85rem]">
          {coffee.name}
          <PenCircle className="-inset-x-3 -inset-y-2 h-[calc(100%+1rem)] w-[calc(100%+1.5rem)]" />
        </h3>
        <p className="mt-1.5 text-[0.95rem] leading-snug text-ink-soft">
          {coffee.roast} · {coffee.weight}
          <span className="hidden @[38rem]:inline"> · {coffee.notes}</span>
        </p>
      </div>

      <div className="tabular text-right font-display text-[1.45rem] font-bold leading-none text-ink @[38rem]:order-none">
        {formatPEN(coffee.price)}
      </div>

      <div className="col-span-2 flex items-center justify-end gap-3 @[38rem]:col-span-1">
        {coffee.grinds.length > 1 ? (
          <fieldset className="flex border border-ink/70" aria-label={`Presentación de ${coffee.name}`}>
            {coffee.grinds.map((g) => (
              <label
                key={g}
                className="cursor-pointer px-2.5 py-2 font-display text-[0.8rem] font-medium uppercase tracking-[0.1em] text-ink-soft transition-colors has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-orange"
              >
                <input
                  type="radio"
                  name={groupId}
                  value={g}
                  checked={grind === g}
                  onChange={() => setGrind(g)}
                  className="sr-only"
                />
                {g}
              </label>
            ))}
          </fieldset>
        ) : (
          <span className="font-display text-[0.8rem] uppercase tracking-[0.1em] text-ink-soft">Molido</span>
        )}

        <button
          type="button"
          onClick={onAdd}
          className="relative inline-flex min-h-11 items-center gap-2 border-2 border-ink bg-ink px-4 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em] text-paper transition-colors hover:bg-roast active:translate-y-px"
        >
          <span aria-live="polite">{added ? "Agregado" : "Agregar"}</span>
          <PenCheck on={added} className="-mr-1 h-5 w-5 [&_.pen-stroke]:stroke-yellow" />
        </button>
      </div>
    </li>
  );
}
