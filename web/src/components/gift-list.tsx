"use client";

import Image from "next/image";
import { useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { LivePrice, useLiveProduct } from "@/components/live-catalog";
import { PenCheck } from "@/components/pen";
import { regalos, type Gift } from "@/data/site";

function AddGift({ gift, wide = false }: { gift: Gift; wide?: boolean }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const { price, available } = useLiveProduct(gift.id, gift.price);
  return (
    <button
      type="button"
      disabled={!available}
      onClick={() => {
        add({ key: gift.id, productId: gift.id, name: gift.name, unitPrice: price, image: gift.image });
        setAdded(true);
      }}
      className={`inline-flex min-h-11 items-center justify-center gap-2 border-2 border-ink bg-ink px-4 font-display text-[0.9rem] font-medium uppercase tracking-[0.12em] text-paper transition-colors hover:bg-roast disabled:cursor-not-allowed disabled:border-ink/40 disabled:bg-transparent disabled:text-ink-soft ${wide ? "w-full sm:w-auto" : ""}`}
    >
      <span aria-live="polite">{!available ? "Agotado" : added ? "Agregado" : "Agregar al pedido"}</span>
      <PenCheck on={added} className="-mr-1 h-5 w-5 [&_.pen-stroke]:stroke-yellow" />
    </button>
  );
}

// The flagship box. On wide screens the whole spread is one screen tall at
// most, so the photo and its story are always seen together.
export function GiftFeature() {
  const g = regalos[0];
  return (
    <article className="@container">
      <div className="grid @[52rem]:h-[clamp(23rem,calc(100svh-21rem),38rem)] @[52rem]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="relative h-[clamp(15rem,45svh,28rem)] overflow-hidden border-b border-ink/75 @[52rem]:h-auto @[52rem]:border-r @[52rem]:border-b-0">
          {g.image && (
            <Image src={g.image} alt={g.name} fill priority quality={90} sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover object-[50%_45%]" />
          )}
        </div>
        <div className="flex min-h-0 flex-col justify-center px-5 py-6 sm:px-10 sm:py-[clamp(1rem,3svh,2.25rem)]">
          <p className="field-label">El favorito de la casa</p>
          <h2 className="mt-2 font-display font-bold leading-[0.95] text-balance" style={{ fontSize: "clamp(2rem, min(3.4vw, 6svh), 3.2rem)" }}>
            {g.name}
          </h2>
          <p className="mt-2 font-script text-[1.4rem] leading-tight text-caramel-ink">
            desde la cuna del norte, un café que honra la fe
          </p>
          <dl className="mt-[clamp(0.75rem,2.4svh,1.5rem)] border-t border-ink/75">
            {[
              ["Incluye", "Café edición Papa León XIV 250 g y taza personalizada"],
              ["Presentación", "Caja de trupán con forma de catedral"],
              ["Envío", "A todo el Perú"],
            ].map(([k, v]) => (
              <div key={k} className="rule-b grid grid-cols-[7.5rem_1fr] items-baseline gap-4 py-[clamp(0.4rem,1.2svh,0.75rem)]">
                <dt className="field-label">{k}</dt>
                <dd className="text-[1rem] leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-[clamp(1rem,3svh,1.75rem)] flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="tabular font-display text-[2rem] font-bold leading-none"><LivePrice id={g.id} fallback={g.price} /></p>
            <AddGift gift={g} wide />
          </div>
        </div>
      </div>
    </article>
  );
}

// The rest of the shelf: six boxes, so three columns close every row. The
// photo height follows the screen height, so name, price and button sit
// right under it in the same view.
export function GiftGrid({ items = regalos.slice(1) }: { items?: Gift[] }) {
  return (
    <div className="@container">
      <ul aria-label="Boxes de regalo" className="-mb-px grid grid-cols-1 overflow-hidden @[34rem]:grid-cols-2 @[60rem]:grid-cols-3">
        {items.map((g) => (
          <li key={g.id} className="group -mr-px flex flex-col border-r border-b border-ink/75 bg-paper">
            <div className="relative h-[clamp(13rem,38svh,22rem)] w-full overflow-hidden bg-paper-deep">
              {g.image && (
                <Image
                  src={g.image}
                  alt={g.name}
                  fill
                  quality={88}
                  sizes="(min-width: 1280px) 28rem, (min-width: 640px) 45vw, 100vw"
                  className="object-cover object-[50%_40%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
              )}
            </div>
            <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
              <h3 className="font-display text-[1.35rem] font-bold leading-tight text-balance">{g.name}</h3>
              <p className="mt-1.5 flex-1 text-[0.98rem] leading-snug text-ink-soft">{g.contents}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="tabular font-display text-[1.5rem] font-bold leading-none"><LivePrice id={g.id} fallback={g.price} /></p>
                <AddGift gift={g} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
