"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCart } from "@/components/cart/cart-context";
import { useLiveCatalog } from "@/components/live-catalog";
import { business, formatPEN } from "@/data/site";

export function CartDrawer() {
  const cart = useCart();
  const ref = useRef<HTMLDialogElement>(null);
  const live = useLiveCatalog();
  // Prices may have changed since the item was added; show today's.
  const priceOf = (l: { productId: string; unitPrice: number }) =>
    live?.[l.productId] ? live[l.productId].priceCents / 100 : l.unitPrice;
  const soldOut = (l: { productId: string }) => live?.[l.productId]?.available === false;
  const subtotal = cart.lines.reduce((n, l) => n + (soldOut(l) ? 0 : priceOf(l) * l.qty), 0);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (cart.isOpen && !dialog.open) dialog.showModal();
    if (!cart.isOpen && dialog.open) dialog.close();
  }, [cart.isOpen]);

  // Fallback for people who prefer to talk: the order as a WhatsApp message.
  function send(e: React.FormEvent) {
    e.preventDefault();
    const lines = cart.lines
      .map((l) => `• ${l.qty} × ${l.name}${l.option ? ` (${l.option})` : ""} — ${formatPEN(l.qty * priceOf(l))}`)
      .join("\n");
    const text = ["¡Hola, José Antonio! Quiero hacer este pedido:", "", lines, "", `Subtotal: ${formatPEN(subtotal)}`].join("\n");
    window.open(
      `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener",
    );
  }

  return (
    <dialog
      ref={ref}
      onClose={cart.close}
      onClick={(e) => e.target === ref.current && cart.close()}
      aria-labelledby="pedido-titulo"
      className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-[28rem] border-l-2 border-ink bg-paper p-0 text-ink"
    >
      <form onSubmit={send} className="flex h-full flex-col">
        <header className="rule-b flex items-center justify-between px-5 py-4">
          <h2 id="pedido-titulo" className="font-display text-[1.6rem] font-bold leading-none">
            Tu pedido
          </h2>
          <button
            type="button"
            onClick={cart.close}
            className="min-h-11 px-3 font-display text-[0.9rem] uppercase tracking-[0.12em] text-ink-soft hover:text-ink"
          >
            Cerrar
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5">
          {cart.lines.length === 0 ? (
            <div className="py-12">
              <p className="font-script text-[1.9rem] leading-tight text-caramel-ink">Tu ficha está en blanco.</p>
              <p className="mt-2 text-ink-soft">
                Marca un café o un cacao en la ficha de cata y aparecerá aquí.
              </p>
              <p className="mt-6 text-[0.95rem]">
                ¿Ya hiciste un pedido?{" "}
                <Link href="/pedido/consulta" onClick={cart.close} className="text-ink underline">
                  Consulta tu pedido
                </Link>
              </p>
            </div>
          ) : (
            <ul>
              {cart.lines.map((l) => (
                <li key={l.key} className="rule-b grid grid-cols-[3.5rem_1fr_auto] gap-x-4 gap-y-2 py-4">
                  <div className="row-span-2 h-[4.5rem] w-14 overflow-hidden border border-ink/70 bg-paper-deep">
                    {l.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={l.image} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div>
                    <p className="font-display text-[1.15rem] font-bold leading-tight">{l.name}</p>
                    {soldOut(l) && <p className="text-[0.95rem] font-medium text-gourmet">Agotado: quítalo para continuar</p>}
                    {l.option && <p className="text-[0.95rem] text-ink-soft">{l.option}</p>}
                  </div>
                  <p className="tabular text-right font-display text-[1.1rem] font-bold">
                    {formatPEN(l.qty * priceOf(l))}
                  </p>
                  <div className="flex w-fit items-center border border-ink/70">
                    <button
                      type="button"
                      aria-label={`Quitar una unidad de ${l.name}`}
                      onClick={() => cart.setQty(l.key, l.qty - 1)}
                      className="h-10 w-10 hover:bg-paper-deep"
                    >
                      <svg aria-hidden viewBox="0 0 20 20" className="mx-auto h-4 w-4"><path d="M4 10.5 C8 9.6 12 10.4 16 9.8" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" /></svg>
                    </button>
                    <span className="tabular w-8 text-center" aria-live="polite">
                      {l.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Agregar una unidad de ${l.name}`}
                      onClick={() => cart.setQty(l.key, l.qty + 1)}
                      className="h-10 w-10 hover:bg-paper-deep"
                    >
                      <svg aria-hidden viewBox="0 0 20 20" className="mx-auto h-4 w-4"><path d="M4 10.4 C8 9.7 12 10.3 16 9.9 M10.2 4 C9.8 8 10.3 12 9.9 16" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" /></svg>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => cart.remove(l.key)}
                    className="col-start-3 justify-self-end text-[0.95rem] text-ink-soft underline hover:text-gourmet"
                  >
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          )}

        </div>

        {cart.lines.length > 0 && (
          <footer className="rule-t bg-paper-deep px-5 py-4">
            <div className="flex items-baseline justify-between">
              <span className="field-label">Subtotal</span>
              <span className="tabular font-display text-[1.6rem] font-bold">{formatPEN(subtotal)}</span>
            </div>
            <Link
              href="/pedido"
              onClick={cart.close}
              className="mt-3 flex min-h-12 w-full items-center justify-center border-2 border-ink bg-ink font-display text-[1rem] font-medium uppercase tracking-[0.12em] text-paper no-underline hover:bg-roast"
            >
              Continuar con el pedido
            </Link>
            <p className="mt-2 text-center text-[0.9rem] text-ink-soft">
              Eliges la entrega y pagas con Yape, Plin o tarjeta.{" "}
              <button type="submit" className="text-ink underline hover:text-roast">
                O envíalo por WhatsApp
              </button>
            </p>
          </footer>
        )}
      </form>
    </dialog>
  );
}
