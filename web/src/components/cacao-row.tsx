"use client";

import { useId, useState } from "react";
import { useCacaoFlavor } from "@/components/cacao-flavor";
import { useCart } from "@/components/cart/cart-context";
import { useLiveCatalog } from "@/components/live-catalog";
import { PenCheck } from "@/components/pen";
import { formatPEN, minitabletas } from "@/data/site";

// Tapping a flavor only selects it; nothing reaches the order until the
// visitor presses Agregar, so a stray tap while scrolling adds nothing.
export function CacaoPicker() {
  const { add } = useCart();
  const groupId = useId();
  const { flavorId, setFlavorId } = useCacaoFlavor();
  const [added, setAdded] = useState(false);
  const live = useLiveCatalog();
  const priceOf = (f: { id: string; price: number }) => (live?.[f.id] ? live[f.id].priceCents / 100 : f.price);
  const soldOut = (id: string) => live?.[id]?.available === false;
  const flavor = minitabletas.flavors.find((f) => f.id === flavorId && !soldOut(f.id));

  return (
    <div className="@container">
      <fieldset>
        <legend className="field-label mb-2">Elige un sabor</legend>
        <div className="grid grid-cols-2 border-l border-t border-ink/70 @[36rem]:grid-cols-4">
          {minitabletas.flavors.map((f) => (
            <label
              key={f.id}
              className="flex min-h-20 cursor-pointer flex-col justify-between gap-2 border-b border-r border-ink/70 p-4 transition-colors hover:bg-paper-deep has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-orange has-disabled:cursor-not-allowed has-disabled:opacity-50 has-disabled:hover:bg-transparent"
            >
              <input
                type="radio"
                name={groupId}
                value={f.id}
                disabled={soldOut(f.id)}
                checked={flavorId === f.id}
                onChange={() => {
                  setFlavorId(f.id);
                  setAdded(false);
                }}
                className="sr-only"
              />
              <span className="font-display text-[1.35rem] font-bold leading-none">{f.flavor}</span>
              <span className="tabular opacity-80">{soldOut(f.id) ? "Agotado" : formatPEN(priceOf(f))}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <button
        type="button"
        disabled={!flavor}
        onClick={() => {
          if (!flavor) return;
          add({
            key: flavor.id,
            productId: flavor.id,
            name: `Minitableta 70 % ${flavor.flavor}`,
            unitPrice: priceOf(flavor),
            image: flavor.image,
          });
          setAdded(true);
        }}
        className="mt-4 inline-flex min-h-11 items-center gap-2 border-2 border-ink bg-ink px-4 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em] text-paper transition-colors hover:bg-roast disabled:cursor-not-allowed disabled:border-ink/40 disabled:bg-transparent disabled:text-ink-soft"
      >
        <span aria-live="polite">
          {added && flavor ? `Agregada: ${flavor.flavor}` : flavor ? `Agregar ${flavor.flavor}` : "Elige un sabor"}
        </span>
        <PenCheck on={added} className="-mr-1 h-5 w-5 [&_.pen-stroke]:stroke-yellow" />
      </button>
    </div>
  );
}

export const cacaoSummary = `${minitabletas.detail}`;
