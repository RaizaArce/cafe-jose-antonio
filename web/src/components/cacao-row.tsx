"use client";

import { useId } from "react";
import { useCacaoFlavor } from "@/components/cacao-flavor";
import { useLiveCatalog } from "@/components/live-catalog";
import { toCents } from "@/lib/money";
import { buyMessage, whatsappLink } from "@/lib/whatsapp";
import { formatPEN, minitabletas } from "@/data/site";

// Tapping a flavor only selects it; WhatsApp opens only from the button.
export function CacaoPicker() {
  const groupId = useId();
  const { flavorId, setFlavorId } = useCacaoFlavor();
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
          const text = buyMessage({
            product: `Minitableta de chocolate 70 % cacao con ${flavor.flavor.toLowerCase()}`,
            presentation: "10 g",
            priceCents: toCents(priceOf(flavor)),
            quantity: 1,
            url: `${window.location.origin}/#cacao`,
          });
          window.open(whatsappLink(text), "_blank", "noopener");
        }}
        className="mt-4 inline-flex min-h-11 items-center gap-2 border-2 border-ink bg-ink px-4 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em] text-paper transition-colors hover:bg-roast disabled:cursor-not-allowed disabled:border-ink/40 disabled:bg-transparent disabled:text-ink-soft"
      >
        {flavor ? `Comprar ${flavor.flavor} por WhatsApp` : "Elige un sabor"}
      </button>
    </div>
  );
}

export const cacaoSummary = `${minitabletas.detail}`;
