"use client";

import { useState } from "react";
import type { PublicPresentation } from "@/lib/catalog";
import { formatCents } from "@/lib/money";
import { buyMessage, whatsappLink } from "@/lib/whatsapp";
import { IconWhatsApp } from "./icons";
import { AddToOrder } from "./add-to-order";

const optionNames: Record<string, string> = { grano: "En grano", molido: "Molido" };

// Product page purchase box (spec 4.3): presentation, grind, quantity, then
// a WhatsApp message with product, presentation, price, quantity and link.
export function ProductBuy({ id, name, image, presentations, options, path }: { id: string; name: string; image: string | null; presentations: PublicPresentation[]; options: string[]; path: string }) {
  const first = presentations.find((s) => s.available) ?? presentations[0];
  const [sizeId, setSizeId] = useState(first?.id);
  const [option, setOption] = useState(options[0]);
  const [qty, setQty] = useState(1);
  const size = presentations.find((s) => s.id === sizeId) ?? first;
  if (!size) return null;
  const price = size.priceCents;

  return (
    <form
      className="mt-8 grid gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        const text = buyMessage({ product: name, presentation: size.label, option: option ? optionNames[option] ?? option : undefined, priceCents: price, quantity: qty, url: `${window.location.origin}${path}` });
        window.open(whatsappLink(text), "_blank", "noopener");
      }}
    >
      {presentations.length > 1 && (
        <fieldset>
          <legend className="v1-eyebrow">Presentación</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {presentations.map((s) => (
              <label key={s.id} className={`cursor-pointer rounded-[4px] border px-4 py-2.5 text-[0.9375rem] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-dorado-2 has-[:checked]:border-cafe has-[:checked]:bg-cafe has-[:checked]:text-crema ${s.available ? "border-kraft" : "border-kraft opacity-50"}`}>
                <input type="radio" name="size" value={s.id} checked={s.id === size.id} disabled={!s.available} onChange={() => setSizeId(s.id)} className="sr-only" />
                {s.label}
                {!s.available && " · agotado"}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {options.length > 1 && (
        <fieldset>
          <legend className="v1-eyebrow">Molienda</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {options.map((o) => (
              <label key={o} className="cursor-pointer rounded-[4px] border px-4 py-2.5 text-[0.9375rem] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-dorado-2 has-[:checked]:border-cafe has-[:checked]:bg-cafe has-[:checked]:text-crema border-kraft">
                <input type="radio" name="option" value={o} checked={o === option} onChange={() => setOption(o)} className="sr-only" />
                {optionNames[o] ?? o}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="flex flex-wrap items-end gap-6">
        <label className="v1-eyebrow">
          Cantidad
          <input type="number" min={1} max={99} value={qty} onChange={(e) => setQty(Math.min(99, Math.max(1, Number(e.target.value) || 1)))} className="v1-field w-24 text-[1rem] normal-case tracking-normal text-cafe" />
        </label>
        <p className="tnum font-serif text-[1.75rem] font-semibold leading-none">
          {price === null ? "Precio por confirmar" : formatCents(price * qty)}
          {price !== null && !size.priceValidated && <span className="ml-2 align-middle font-sans text-[0.8125rem] font-normal text-cafe-3">referencial</span>}
        </p>
      </div>
      <div className="grid max-w-[28rem] gap-3">
      <AddToOrder
        item={{ productId: id, name, presentation: size.label, option: option ? optionNames[option] ?? option : undefined, priceCents: price, image }}
        qty={qty}
        disabled={!size.available}
        className="v1-btn v1-btn-cafe w-full"
      />
      <button type="submit" disabled={!size.available} className="v1-btn v1-btn-wa w-full disabled:opacity-50 order-first">
        <IconWhatsApp className="h-5 w-5" />
        {!size.available ? "Agotado" : price === null ? "Consultar precio por WhatsApp" : "Comprar por WhatsApp"}
      </button>
      </div>
    </form>
  );
}
