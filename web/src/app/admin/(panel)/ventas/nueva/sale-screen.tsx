"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { registerSale } from "../../../sale-actions";

export type Sellable = {
  presentationId: string;
  label: string;
  priceCents: number | null;
  stock: number | null;
  available: boolean;
  name: string;
  code: string | null;
  image: string | null;
  options: string[] | null;
  published: boolean;
};

type Line = { presentationId: string; qty: number; option: string | null };

const METHODS = [
  { value: "efectivo", label: "Efectivo" },
  { value: "yape", label: "Yape" },
  { value: "plin", label: "Plin" },
  { value: "pos", label: "Tarjeta (POS)" },
  { value: "transferencia", label: "Transferencia" },
] as const;

const GRIND: Record<string, string> = { grano: "En grano", molido: "Molido" };

const soles = (c: number) => `S/ ${(c / 100).toFixed(2)}`;
const input = "min-h-11 w-full border-b-2 border-ink bg-transparent px-1 text-[1.05rem] outline-none focus:border-orange";
const label = "field-label block";
const btn =
  "min-h-11 border-2 border-ink px-3 font-display text-[0.85rem] font-medium uppercase tracking-[0.1em] text-ink hover:bg-ink hover:text-paper disabled:opacity-50";

function toCents(s: string) {
  const n = Number(s.replace(",", ".").trim() || "0");
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN;
}

export function SaleScreen({ items }: { items: Sellable[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [channel, setChannel] = useState<"tienda" | "whatsapp">("tienda");
  const [paid, setPaid] = useState(true);
  const [method, setMethod] = useState<string>("efectivo");
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [discount, setDiscount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const byId = useMemo(() => new Map(items.map((i) => [i.presentationId, i])), [items]);
  const found = useMemo(() => {
    const t = q.trim().toLowerCase();
    const hits = items.filter((i) => !t || i.name.toLowerCase().includes(t) || (i.code ?? "").toLowerCase().includes(t) || i.label.toLowerCase().includes(t));
    // Sellable first: the ones without price or not available go to the end.
    const sellable = (i: (typeof items)[number]) => i.priceCents !== null && i.available;
    return [...hits.filter(sellable), ...hits.filter((i) => !sellable(i))];
  }, [items, q]);
  // 8 per page, back to the first on each search.
  const PER = 8;
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(found.length / PER));
  const at = Math.min(page, pages - 1);
  const shown = found.slice(at * PER, at * PER + PER);

  const inCart = (id: string) => lines.filter((l) => l.presentationId === id).reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((n, l) => n + (byId.get(l.presentationId)?.priceCents ?? 0) * l.qty, 0);
  const discountCents = toCents(discount);
  const total = subtotal - (Number.isNaN(discountCents) ? 0 : discountCents);

  function add(i: Sellable) {
    setError(null);
    const opt = i.options?.length ? i.options[0] : null;
    setLines((ls) => {
      const at = ls.findIndex((l) => l.presentationId === i.presentationId && l.option === opt);
      if (at >= 0) return ls.map((l, k) => (k === at ? { ...l, qty: l.qty + 1 } : l));
      return [...ls, { presentationId: i.presentationId, qty: 1, option: opt }];
    });
  }

  const setLine = (k: number, change: Partial<Line>) => setLines((ls) => ls.map((l, j) => (j === k ? { ...l, ...change } : l)));
  const removeLine = (k: number) => setLines((ls) => ls.filter((_, j) => j !== k));

  function submit() {
    setError(null);
    if (Number.isNaN(discountCents)) return setError("Descuento no válido.");
    start(async () => {
      const r = await registerSale({
        channel,
        customerName: customer,
        phone,
        notes,
        paid,
        method: paid ? (method as (typeof METHODS)[number]["value"]) : null,
        discountCents,
        lines,
      });
      if (r.error) setError(r.error);
      else if (r.code) router.push(`/admin/ventas/${r.code}?nueva=1`);
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_26rem]">
      {/* Products */}
      <section aria-labelledby="buscar" className="sheet px-4 py-4 sm:px-6">
        <h2 id="buscar" className="font-display text-[1.4rem] font-bold">
          Productos
        </h2>
        <label className="mt-2 block">
          <span className="sr-only">Buscar producto</span>
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Buscar por nombre, código o presentación" className={input} autoFocus />
        </label>
        <ul className="mt-3">
          {shown.map((i) => {
            const left = i.stock === null ? null : i.stock - inCart(i.presentationId);
            const blocked = i.priceCents === null || !i.available || (left !== null && left <= 0);
            return (
              <li key={i.presentationId} className="rule-b flex items-center gap-3 py-2">
                {i.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={i.image} alt="" className="h-11 w-11 shrink-0 border border-ink/30 bg-paper-deep object-contain" />
                ) : (
                  <span className="h-11 w-11 shrink-0 border border-dashed border-ink/30" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">
                    {i.name} · {i.label}
                  </span>
                  <span className="block text-[0.85rem] text-ink-soft">
                    {i.priceCents === null ? "sin precio" : soles(i.priceCents)}
                    {" · "}
                    {left === null ? "stock sin control" : left <= 0 ? <strong className="text-gourmet">agotado</strong> : `quedan ${left}`}
                    {!i.available && " · no disponible"}
                  </span>
                </span>
                <button type="button" onClick={() => add(i)} disabled={blocked} className={btn} aria-label={`Añadir ${i.name} ${i.label}`}>
                  + Añadir
                </button>
              </li>
            );
          })}
          {found.length === 0 && <li className="py-6 text-center text-ink-soft">Sin resultados.</li>}
        </ul>
        {pages > 1 && (
          <nav aria-label="Páginas de productos" className="mt-3 flex items-center justify-between gap-2">
            <button type="button" onClick={() => setPage(at - 1)} disabled={at === 0} className={btn}>
              ← Anterior
            </button>
            <span className="text-ink-soft">
              Página {at + 1} de {pages}
            </span>
            <button type="button" onClick={() => setPage(at + 1)} disabled={at >= pages - 1} className={btn}>
              Siguiente →
            </button>
          </nav>
        )}
      </section>

      {/* Cart */}
      <section aria-labelledby="venta" className="sheet px-4 py-4 sm:px-6 lg:sticky lg:top-4 lg:self-start">
        <h2 id="venta" className="font-display text-[1.4rem] font-bold">
          Venta
        </h2>

        <fieldset className="mt-2">
          <legend className={label}>Canal</legend>
          <div className="flex gap-4">
            {(["tienda", "whatsapp"] as const).map((c) => (
              <label key={c} className="flex min-h-11 items-center gap-2">
                <input type="radio" name="channel" checked={channel === c} onChange={() => setChannel(c)} className="h-4 w-4 accent-[var(--roast)]" />
                {c === "tienda" ? "En tienda" : "WhatsApp"}
              </label>
            ))}
          </div>
        </fieldset>

        {lines.length === 0 ? (
          <p className="py-6 text-ink-soft">Añade productos de la lista.</p>
        ) : (
          <ul className="mt-2">
            {lines.map((l, k) => {
              const i = byId.get(l.presentationId)!;
              return (
                <li key={k} className="rule-b py-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-medium">
                      {i.name} · {i.label}
                    </span>
                    <span className="tabular">{soles((i.priceCents ?? 0) * l.qty)}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <button type="button" className={btn} onClick={() => (l.qty > 1 ? setLine(k, { qty: l.qty - 1 }) : removeLine(k))} aria-label="Quitar uno">
                      −
                    </button>
                    <input
                      value={l.qty}
                      onChange={(e) => {
                        const n = parseInt(e.target.value, 10);
                        if (Number.isFinite(n) && n > 0 && n < 1000) setLine(k, { qty: n });
                      }}
                      inputMode="numeric"
                      aria-label="Cantidad"
                      className="tabular min-h-11 w-14 border-b-2 border-ink bg-transparent text-center"
                    />
                    <button type="button" className={btn} onClick={() => setLine(k, { qty: l.qty + 1 })} aria-label="Añadir uno">
                      +
                    </button>
                    {i.options?.length ? (
                      <select value={l.option ?? ""} onChange={(e) => setLine(k, { option: e.target.value })} aria-label="Molienda" className="min-h-11 border-b-2 border-ink bg-transparent px-1">
                        {i.options.map((o) => (
                          <option key={o} value={o}>
                            {GRIND[o] ?? o}
                          </option>
                        ))}
                      </select>
                    ) : null}
                    <button type="button" onClick={() => removeLine(k)} className="ml-auto min-h-11 px-2 text-[0.9rem] text-gourmet underline">
                      Quitar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
          <label className="col-span-2">
            <span className={label}>Cliente {channel === "tienda" && "(opcional)"}</span>
            <input value={customer} onChange={(e) => setCustomer(e.target.value)} maxLength={80} className={input} />
          </label>
          <label>
            <span className={label}>Celular {channel === "whatsapp" ? "*" : "(opcional)"}</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} inputMode="tel" className={input} />
          </label>
          <label>
            <span className={label}>Descuento S/</span>
            <input value={discount} onChange={(e) => setDiscount(e.target.value)} inputMode="decimal" placeholder="0.00" className={`${input} tabular`} />
          </label>
          <label className="col-span-2">
            <span className={label}>Nota (opcional)</span>
            <input value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={300} className={input} />
          </label>
        </div>

        <label className="mt-4 flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} className="h-4 w-4 accent-[var(--roast)]" />
          <span>
            <strong>Ya pagó</strong> {!paid && <span className="text-ink-soft">— queda pendiente; el stock baja cuando se registre el pago</span>}
          </span>
        </label>
        {paid && (
          <fieldset>
            <legend className={label}>Método de pago</legend>
            <div className="flex flex-wrap gap-x-4">
              {METHODS.map((m) => (
                <label key={m.value} className="flex min-h-11 items-center gap-2">
                  <input type="radio" name="method" checked={method === m.value} onChange={() => setMethod(m.value)} className="h-4 w-4 accent-[var(--roast)]" />
                  {m.label}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <dl className="mt-4 border-t-2 border-ink pt-3">
          <div className="flex justify-between text-ink-soft">
            <dt>Subtotal</dt>
            <dd className="tabular">{soles(subtotal)}</dd>
          </div>
          {discountCents > 0 && (
            <div className="flex justify-between text-ink-soft">
              <dt>Descuento</dt>
              <dd className="tabular">− {soles(discountCents)}</dd>
            </div>
          )}
          <div className="mt-1 flex justify-between font-display text-[1.6rem] font-bold">
            <dt>Total</dt>
            <dd className="tabular">{soles(Math.max(total, 0))}</dd>
          </div>
        </dl>

        {error && (
          <p role="alert" className="mt-3 border-l-4 border-gourmet bg-paper-deep px-3 py-2 font-medium text-gourmet">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={submit}
          disabled={pending || lines.length === 0}
          className="mt-4 min-h-12 w-full border-2 border-ink bg-ink font-display text-[1rem] font-medium uppercase tracking-[0.12em] text-paper hover:bg-roast disabled:opacity-50"
        >
          {pending ? "Registrando…" : paid ? `Cobrar ${soles(Math.max(total, 0))}` : "Guardar como pendiente"}
        </button>
      </section>
    </div>
  );
}
