"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { useCart } from "@/components/cart/cart-context";
import { Field } from "@/components/field";
import { formatCents, toCents } from "@/lib/money";
import { placeOrder } from "./actions";

type Errors = Partial<Record<string, string[]>>;
type Delivery = "recojo" | "chiclayo" | "provincia";
type Zone = { id: string; delivery: "recojo" | "chiclayo" | "provincia"; name: string; cents: number; eta: string };

const deliveryInfo: Record<Delivery, { label: string; detail: string }> = {
  recojo: { label: "Recojo en tienda", detail: "Torres Paz 792, Chiclayo" },
  chiclayo: { label: "Delivery en Chiclayo", detail: "Chiclayo y distritos cercanos" },
  provincia: { label: "Envío a provincia", detail: "Por agencia (Olva o Shalom)" },
};

export function CheckoutForm({
  prices,
  zones,
  freeFromCents,
}: {
  prices: Record<string, { priceCents: number; available: boolean }>;
  zones: Zone[];
  freeFromCents: number;
}) {
  const cart = useCart();
  const router = useRouter();
  const [delivery, setDelivery] = useState<Delivery>("recojo");
  const [zoneId, setZoneId] = useState("");
  const [docType, setDocType] = useState<"boleta" | "factura">("boleta");
  const [errors, setErrors] = useState<Errors>({});
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  if (!cart.ready) {
    return <p className="py-16 text-ink-soft">Cargando tu pedido…</p>;
  }

  if (cart.lines.length === 0) {
    return (
      <div className="sheet mt-4 px-5 py-12 sm:px-8">
        <p className="font-script text-[2rem] leading-tight text-caramel-ink">Tu pedido está en blanco.</p>
        <p className="mt-2 max-w-[48ch] text-ink-soft">
          Elige un café, un cacao o un box de regalo y vuelve aquí para completar tus datos y pagar.
        </p>
        <Link
          href="/#cafe"
          className="mt-6 inline-flex min-h-12 items-center border-2 border-ink bg-ink px-6 font-display text-[1rem] font-medium uppercase tracking-[0.12em] text-paper no-underline hover:bg-roast"
        >
          Ver los cafés
        </Link>
      </div>
    );
  }

  // Today's price from the server; the cart's stored price is only a fallback.
  const priceOf = (productId: string, stored: number) => prices[productId]?.priceCents ?? toCents(stored);
  const soldOut = cart.lines.filter((l) => prices[l.productId] && !prices[l.productId].available);
  const lines = cart.lines.filter((l) => !soldOut.includes(l));
  const subtotal = lines.reduce((n, l) => n + priceOf(l.productId, l.unitPrice) * l.qty, 0);

  const zonesHere = zones.filter((z) => z.delivery === delivery);
  const zone = zonesHere.find((z) => z.id === zoneId);
  const freeShipping = freeFromCents > 0 && subtotal >= freeFromCents;
  const shippingCents = delivery === "recojo" || !zone || freeShipping ? 0 : zone.cents;
  const minFor = (d: Delivery) => Math.min(...zones.filter((z) => z.delivery === d).map((z) => z.cents));
  const total = subtotal + shippingCents;
  const err = (k: string) => errors[k]?.[0];

  function chooseDelivery(d: Delivery) {
    setDelivery(d);
    setZoneId("");
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (soldOut.length) {
      setErrors({ items: ["Quita los productos agotados para continuar."] });
      return;
    }
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "");
    startTransition(async () => {
      const result = await placeOrder({
        customerName: text("customerName"),
        phone: text("phone"),
        email: text("email"),
        delivery,
        zoneId: delivery === "recojo" ? undefined : zoneId,
        address: text("address"),
        reference: text("reference"),
        notes: text("notes"),
        docType,
        docNumber: text("docNumber"),
        businessName: text("businessName"),
        consent: f.get("consent") === "on",
        items: lines.map((l) => ({ productId: l.productId, option: l.option, qty: l.qty })),
      });
      if (result.ok) {
        cart.clear();
        router.push(result.url);
        return;
      }
      setErrors(result.errors);
      // Move focus to the first field with a problem.
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
    });
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
      <div className="sheet">
        <section aria-labelledby="datos-titulo" className="rule-b px-4 py-6 sm:px-8">
          <h2 id="datos-titulo" className="font-display text-[1.5rem] font-bold leading-none">
            1 · Tus datos
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field label="Nombre y apellido" name="customerName" autoComplete="name" required error={err("customerName")} className="sm:col-span-2" />
            <Field
              label="Celular (WhatsApp)"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="9XX XXX XXX"
              required
              error={err("phone")}
              hint="Te escribimos aquí si hay alguna novedad."
            />
            <Field label="Correo (opcional)" name="email" type="email" autoComplete="email" error={err("email")} />
          </div>
        </section>

        <section aria-labelledby="entrega-titulo" className="rule-b px-4 py-6 sm:px-8">
          <h2 id="entrega-titulo" className="font-display text-[1.5rem] font-bold leading-none">
            2 · Entrega
          </h2>
          <fieldset className="mt-4">
            <legend className="sr-only">Forma de entrega</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {(Object.keys(deliveryInfo) as Delivery[]).map((k) => (
                <label
                  key={k}
                  className="flex cursor-pointer flex-col gap-1 border-2 border-ink/30 px-4 py-3 has-[:checked]:border-ink has-[:checked]:bg-paper-deep has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-orange"
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="delivery"
                      value={k}
                      checked={delivery === k}
                      onChange={() => chooseDelivery(k)}
                      className="h-4 w-4 accent-[var(--roast)]"
                    />
                    <span className="font-display text-[1.05rem] font-bold">{deliveryInfo[k].label}</span>
                  </span>
                  <span className="text-[0.92rem] leading-snug text-ink-soft">{deliveryInfo[k].detail}</span>
                  <span className="tabular font-display font-bold">
                    {k === "recojo" ? "Gratis" : `Desde ${formatCents(minFor(k))}`}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {delivery !== "recojo" && (
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="zona" className="field-label">
                  {delivery === "chiclayo" ? "Distrito" : "Departamento"}
                </label>
                <select
                  id="zona"
                  value={zoneId}
                  onChange={(e) => setZoneId(e.target.value)}
                  aria-invalid={!!err("zoneId")}
                  aria-describedby={err("zoneId") ? "zona-error" : zone ? "zona-eta" : undefined}
                  className="mt-1 block min-h-11 w-full border-b-2 border-ink bg-transparent px-1 text-[1.05rem] outline-none focus:border-orange aria-[invalid=true]:border-gourmet"
                >
                  <option value="">Elige…</option>
                  {zonesHere.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name} · {formatCents(z.cents)}
                    </option>
                  ))}
                </select>
                {err("zoneId") ? (
                  <p id="zona-error" className="mt-1 text-[0.95rem] text-gourmet">
                    {err("zoneId")}
                  </p>
                ) : (
                  zone && (
                    <p id="zona-eta" className="mt-1 text-[0.92rem] text-ink-soft">
                      Llega en {zone.eta}.
                    </p>
                  )
                )}
              </div>
              <Field
                label={delivery === "chiclayo" ? "Dirección" : "Ciudad, dirección o agencia de destino"}
                name="address"
                autoComplete="street-address"
                required
                error={err("address")}
              />
              <Field label="Referencia (opcional)" name="reference" error={err("reference")} className="sm:col-span-2" />
            </div>
          )}
          {freeFromCents > 0 && delivery !== "recojo" && (
            <p className="mt-4 text-[0.95rem]">
              {freeShipping ? (
                <strong>¡Tu envío es gratis!</strong>
              ) : (
                <>
                  Envío gratis desde {formatCents(freeFromCents)}. Te faltan{" "}
                  <strong className="tabular">{formatCents(freeFromCents - subtotal)}</strong>.
                </>
              )}
            </p>
          )}
        </section>

        <section aria-labelledby="comprobante-titulo" className="rule-b px-4 py-6 sm:px-8">
          <h2 id="comprobante-titulo" className="font-display text-[1.5rem] font-bold leading-none">
            3 · Comprobante
          </h2>
          <fieldset className="mt-4">
            <legend className="sr-only">Tipo de comprobante</legend>
            <div className="flex gap-2">
              {(["boleta", "factura"] as const).map((t) => (
                <label
                  key={t}
                  className="flex min-h-11 cursor-pointer items-center gap-2.5 border-2 border-ink/30 px-4 has-[:checked]:border-ink has-[:checked]:bg-paper-deep has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-orange"
                >
                  <input
                    type="radio"
                    name="docType"
                    value={t}
                    checked={docType === t}
                    onChange={() => setDocType(t)}
                    className="h-4 w-4 accent-[var(--roast)]"
                  />
                  <span className="font-display text-[1.05rem] font-bold">{t === "boleta" ? "Boleta" : "Factura"}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {docType === "boleta" ? (
              <Field
                key="dni"
                label="DNI (opcional)"
                name="docNumber"
                inputMode="numeric"
                maxLength={8}
                error={err("docNumber")}
                hint="Solo si quieres la boleta a tu nombre."
              />
            ) : (
              <>
                <Field key="ruc" label="RUC" name="docNumber" inputMode="numeric" maxLength={11} required error={err("docNumber")} />
                <Field label="Razón social" name="businessName" autoComplete="organization" required error={err("businessName")} />
              </>
            )}
          </div>
        </section>

        <section aria-labelledby="nota-titulo" className="px-4 py-6 sm:px-8">
          <h2 id="nota-titulo" className="font-display text-[1.5rem] font-bold leading-none">
            4 · Nota para la tienda
          </h2>
          <Field
            label="Nota (opcional)"
            name="notes"
            multiline
            placeholder="Ej.: es para regalo, molido para prensa francesa"
            error={err("notes")}
            className="mt-4"
          />
          <label className="mt-6 flex items-start gap-3 text-[0.98rem] leading-snug">
            <input
              type="checkbox"
              name="consent"
              aria-invalid={!!err("consent")}
              aria-describedby={err("consent") ? "consent-error" : undefined}
              className="mt-1 h-4 w-4 shrink-0 accent-[var(--roast)]"
            />
            <span>
              Autorizo a Café & Cacao José Antonio a usar mis datos solo para gestionar este pedido y su entrega (Ley 29733).
            </span>
          </label>
          {err("consent") && (
            <p id="consent-error" className="mt-1 text-[0.95rem] text-gourmet">
              {err("consent")}
            </p>
          )}
        </section>
      </div>

      <aside aria-labelledby="resumen-titulo" className="sheet lg:sticky lg:top-24">
        <h2 id="resumen-titulo" className="rule-b px-5 py-4 font-display text-[1.5rem] font-bold leading-none">
          Tu pedido
        </h2>
        <ul className="px-5">
          {cart.lines.map((l) => {
            const out = soldOut.includes(l);
            return (
              <li key={l.key} className="rule-b flex items-baseline justify-between gap-4 py-3">
                <span className={out ? "opacity-60" : undefined}>
                  <span className="block leading-snug">
                    {l.qty} × {l.name}
                  </span>
                  {l.option && <span className="block text-[0.92rem] text-ink-soft">{l.option}</span>}
                  {out && (
                    <span className="block text-[0.95rem] font-medium text-gourmet">
                      Agotado.{" "}
                      <button type="button" onClick={() => cart.remove(l.key)} className="underline">
                        Quitar
                      </button>
                    </span>
                  )}
                </span>
                {!out && (
                  <span className="tabular shrink-0 font-display font-bold">
                    {formatCents(priceOf(l.productId, l.unitPrice) * l.qty)}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        <dl className="space-y-1.5 px-5 py-4">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Subtotal</dt>
            <dd className="tabular">{formatCents(subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-soft">Envío{zone ? ` · ${zone.name}` : ""}</dt>
            <dd className="tabular shrink-0">
              {delivery === "recojo" || freeShipping ? "Gratis" : zone ? formatCents(zone.cents) : "Elige destino"}
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t-2 border-ink pt-2">
            <dt className="field-label">Total</dt>
            <dd className="tabular font-display text-[1.7rem] font-bold">{formatCents(total)}</dd>
          </div>
        </dl>
        <div className="rule-t bg-paper-deep px-5 py-4">
          {err("items") && (
            <p role="alert" className="mb-3 text-[0.95rem] text-gourmet">
              {err("items")}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="min-h-12 w-full border-2 border-ink bg-ink font-display text-[1rem] font-medium uppercase tracking-[0.12em] text-paper hover:bg-roast disabled:opacity-60"
          >
            {pending ? "Registrando…" : "Registrar pedido e ir a pagar"}
          </button>
          <p className="mt-2 text-center text-[0.9rem] text-ink-soft">Paga con Yape, Plin o tarjeta en el siguiente paso.</p>
        </div>
      </aside>
    </form>
  );
}
