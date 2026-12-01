"use client";

import { useEffect } from "react";
import { useCart } from "@/components/cart/cart-context";

const VISIBLE_MS = 6000;

// Confirms every add and offers an immediate undo, so a stray tap while
// scrolling never leaves an unwanted product in the order.
export function AddedToast() {
  const { lastAdded, undoLast, dismissLast, open, isOpen } = useCart();

  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(dismissLast, VISIBLE_MS);
    return () => clearTimeout(t);
  }, [lastAdded, dismissLast]);

  if (!lastAdded || isOpen) return null;
  const { line, qty } = lastAdded;

  return (
    <div
      role="status"
      key={lastAdded.id}
      className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-[34rem] items-center gap-3 border-2 border-ink bg-paper p-2.5 pr-3 text-ink sm:bottom-5"
    >
      {line.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={line.image} alt="" className="h-14 w-11 shrink-0 border border-ink/70 bg-paper-deep object-cover" />
      )}
      <p className="min-w-0 flex-1 leading-tight">
        <span className="block field-label">Agregado al pedido</span>
        <span className="block truncate font-display text-[1.05rem] font-bold">
          {qty > 1 ? `${qty} × ` : ""}
          {line.name}
          {line.option ? ` · ${line.option}` : ""}
        </span>
      </p>
      <button
        type="button"
        onClick={undoLast}
        className="min-h-11 shrink-0 px-2 font-display text-[0.85rem] uppercase tracking-[0.1em] text-ink-soft underline decoration-ink/40 underline-offset-[0.3em] hover:text-gourmet"
      >
        Deshacer
      </button>
      <button
        type="button"
        onClick={open}
        className="min-h-11 shrink-0 border-2 border-ink bg-ink px-3 font-display text-[0.85rem] font-medium uppercase tracking-[0.1em] text-paper hover:bg-roast"
      >
        Ver pedido
      </button>
    </div>
  );
}
