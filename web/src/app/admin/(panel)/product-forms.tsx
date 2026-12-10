"use client";

import { useActionState, useState } from "react";
import {
  changeStock,
  deletePhoto,
  newLot,
  newPresentation,
  newProduct,
  removeLot,
  removePresentation,
  removeProduct,
  saveLot,
  savePresentationInfo,
  saveProductInfo,
  setMainPhoto,
  stopTrackingStock,
  uploadPhotos,
  type ActionState,
} from "../product-actions";

const input = "min-h-11 w-full border-b-2 border-ink bg-transparent px-1 text-[1.05rem] outline-none focus:border-orange";
const btn =
  "min-h-11 border-2 border-ink px-4 font-display text-[0.85rem] font-medium uppercase tracking-[0.12em] text-ink hover:bg-ink hover:text-paper disabled:opacity-60";
const primary = `${btn} bg-ink text-paper hover:bg-roast`;
const quiet = "min-h-11 px-2 text-[0.9rem] text-ink-soft underline hover:text-ink disabled:opacity-60";
const danger = "min-h-11 px-2 text-[0.9rem] text-gourmet underline disabled:opacity-60";
const label = "field-label block";
const check = "flex min-h-11 items-center gap-2";
const box = "h-4 w-4 accent-[var(--roast)]";

function Status({ state, pending, ok = "Guardado" }: { state: ActionState; pending: boolean; ok?: string }) {
  return (
    <span role="status" className={`text-[0.9rem] ${state.error ? "font-medium text-gourmet" : "text-ink-soft"}`}>
      {pending ? "Guardando…" : state.error ? state.error : state.saved ? (state.message ?? ok) : ""}
    </span>
  );
}

/** A small button that asks before running a destructive action. */
function ConfirmButton({ action, question, children, className = danger }: { action: () => Promise<void>; question: string; children: React.ReactNode; className?: string }) {
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      className={className}
      onClick={async () => {
        if (!confirm(question)) return;
        setPending(true);
        try {
          await action();
        } finally {
          setPending(false);
        }
      }}
    >
      {pending ? "…" : children}
    </button>
  );
}

// ── Product info ────────────────────────────────────────────────────────

type ProductValues = {
  id: string;
  name: string;
  code: string | null;
  category: string | null;
  description: string | null;
  features: string | null;
  origin: string | null;
  options: string[] | null;
  published: boolean;
  sortOrder: number;
};

export function ProductInfoForm({ product }: { product?: ProductValues }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(product ? saveProductInfo.bind(null, product.id) : newProduct, {});
  const opts = product?.options ?? [];
  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2">
      <label className="sm:col-span-2">
        <span className={label}>Nombre *</span>
        <input name="name" required maxLength={80} defaultValue={product?.name} className={input} />
      </label>
      <label>
        <span className={label}>Código (ej. CAF-015)</span>
        <input name="code" maxLength={20} defaultValue={product?.code ?? ""} className={`${input} uppercase`} />
      </label>
      <label>
        <span className={label}>Categoría *</span>
        <select name="category" required defaultValue={product?.category ?? ""} className={input}>
          <option value="" disabled>
            Elige…
          </option>
          <option value="cafe">Café</option>
          <option value="cacao">Cacao</option>
          <option value="chocolate">Chocolates</option>
          <option value="otros">Otros</option>
        </select>
      </label>
      <label className="sm:col-span-2">
        <span className={label}>Descripción</span>
        <textarea name="description" rows={4} maxLength={2000} defaultValue={product?.description ?? ""} className={`${input} py-2`} />
      </label>
      <label className="sm:col-span-2">
        <span className={label}>Características técnicas (solo datos confirmados)</span>
        <textarea name="features" rows={3} maxLength={2000} defaultValue={product?.features ?? ""} className={`${input} py-2`} />
      </label>
      <label>
        <span className={label}>Origen (solo si está confirmado)</span>
        <input name="origin" maxLength={120} defaultValue={product?.origin ?? ""} className={input} />
      </label>
      <label>
        <span className={label}>Orden en la tienda (menor = primero)</span>
        <input name="sortOrder" inputMode="numeric" defaultValue={product?.sortOrder ?? 0} className={`${input} tabular`} />
      </label>
      <fieldset className="sm:col-span-2">
        <legend className={label}>Molienda que se puede elegir (solo café)</legend>
        <div className="flex flex-wrap gap-x-6">
          <label className={check}>
            <input type="checkbox" name="options" value="grano" defaultChecked={opts.includes("grano")} className={box} />
            En grano
          </label>
          <label className={check}>
            <input type="checkbox" name="options" value="molido" defaultChecked={opts.includes("molido")} className={box} />
            Molido
          </label>
        </div>
      </fieldset>
      <label className={`${check} sm:col-span-2`}>
        <input type="checkbox" name="published" defaultChecked={product?.published ?? false} className={box} />
        <span>
          <strong>Publicado</strong> — se ve en la tienda. Desmárcalo para ocultarlo sin borrarlo.
        </span>
      </label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button className={primary} disabled={pending}>
          {product ? "Guardar datos" : "Crear y seguir con fotos →"}
        </button>
        <Status state={state} pending={pending} />
      </div>
    </form>
  );
}

export function DeleteProductForm({ id, hasOrders }: { id: string; hasOrders: boolean }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(removeProduct.bind(null, id), {});
  if (hasOrders) {
    return <p className="text-ink-soft">Este producto tiene pedidos, así que no se puede borrar. Para que no aparezca en la tienda, desmarca «Publicado».</p>;
  }
  return (
    <form action={action} className="flex flex-wrap items-end gap-4">
      <label className="min-w-[14rem]">
        <span className={label}>Escribe BORRAR para confirmar</span>
        <input name="confirm" autoComplete="off" className={input} />
      </label>
      <button className={`${btn} border-gourmet text-gourmet hover:bg-gourmet hover:text-paper`} disabled={pending}>
        Borrar producto
      </button>
      <Status state={state} pending={pending} />
    </form>
  );
}

// ── Photos ──────────────────────────────────────────────────────────────

export function PhotoManager({ productId, photos, legacyImage }: { productId: string; photos: { id: string; url: string }[]; legacyImage: string | null }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(uploadPhotos.bind(null, productId), {});
  // Small local previews of the chosen files, before uploading.
  const [previews, setPreviews] = useState<{ url: string; name: string }[]>([]);
  // After an upload the input is emptied, so the previews go too.
  const [seen, setSeen] = useState(state);
  if (seen !== state) {
    setSeen(state);
    setPreviews([]);
  }
  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    previews.forEach((p) => URL.revokeObjectURL(p.url));
    setPreviews([...(e.target.files ?? [])].map((f) => ({ url: URL.createObjectURL(f), name: f.name })));
  }
  return (
    <div>
      {photos.length === 0 && legacyImage && (
        <div className="mb-4 flex items-center gap-3 text-ink-soft">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={legacyImage} alt="" className="h-20 w-20 border border-ink/30 bg-paper-deep object-contain" />
          <span>Foto actual de la tienda. Al subir una foto nueva, esa pasa a ser la principal.</span>
        </div>
      )}
      {photos.length > 0 && (
        <ul className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((p, i) => (
            <li key={p.id} className="border border-ink/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt="" className="aspect-square w-full bg-paper-deep object-contain" />
              <div className="flex flex-wrap items-center justify-between gap-1 px-2 py-1">
                {i === 0 ? (
                  <span className="text-[0.85rem] font-medium">★ Principal</span>
                ) : (
                  <ConfirmButton className={quiet} question="¿Usar esta foto como principal en la tienda?" action={() => setMainPhoto(productId, p.id)}>
                    Hacer principal
                  </ConfirmButton>
                )}
                <ConfirmButton question="¿Borrar esta foto? No se puede deshacer." action={() => deletePhoto(productId, p.id)}>
                  Borrar
                </ConfirmButton>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form action={action} className="flex flex-wrap items-end gap-4">
        <label className="min-w-[16rem] flex-1">
          <span className={label}>Subir fotos (JPG, PNG o WebP; hasta 10, 8 MB cada una)</span>
          <input type="file" name="photos" accept="image/jpeg,image/png,image/webp,image/avif,image/heic" multiple required onChange={pick} className="mt-2 block w-full text-[0.95rem]" />
          {previews.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Vista previa">
              {previews.map((p) => (
                <li key={p.url} title={p.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt={p.name} className="h-16 w-16 border border-ink/30 bg-paper-deep object-cover" />
                </li>
              ))}
            </ul>
          )}
        </label>
        <button className={btn} disabled={pending}>
          {pending ? "Subiendo…" : "Subir"}
        </button>
        <Status state={state} pending={pending} ok="Listo" />
      </form>
      <p className="mt-2 text-[0.9rem] text-ink-soft">Se reducen a 1600 px y se convierten a WebP solas. La primera foto es la que muestra la tienda.</p>
    </div>
  );
}

// ── Presentations and stock ─────────────────────────────────────────────

type Size = {
  id: string;
  label: string;
  priceCents: number | null;
  priceValidated: boolean;
  available: boolean;
  stock: number | null;
  lowStockAt: number;
  sortOrder: number;
};

function SizeFields({ s }: { s?: Size }) {
  return (
    <>
      <label>
        <span className={label}>Presentación *</span>
        <input name="label" required maxLength={40} defaultValue={s?.label} placeholder="250 g" className={input} />
      </label>
      <label>
        <span className={label}>Precio S/</span>
        <input
          name="price"
          inputMode="decimal"
          defaultValue={s?.priceCents != null ? (s.priceCents / 100).toFixed(2) : ""}
          placeholder="por confirmar"
          className={`${input} tabular`}
        />
      </label>
      <label>
        <span className={label}>Avisar stock bajo en</span>
        <input name="lowStockAt" inputMode="numeric" defaultValue={s?.lowStockAt ?? 3} className={`${input} tabular`} />
      </label>
      <label>
        <span className={label}>Orden</span>
        <input name="sortOrder" inputMode="numeric" defaultValue={s?.sortOrder ?? 0} className={`${input} tabular`} />
      </label>
      <label className={check}>
        <input type="checkbox" name="validated" defaultChecked={s?.priceValidated ?? false} className={box} />
        Precio validado
      </label>
      <label className={check}>
        <input type="checkbox" name="available" defaultChecked={s?.available ?? true} className={box} />
        Disponible
      </label>
    </>
  );
}

export function SizeRow({ s }: { s: Size }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(savePresentationInfo.bind(null, s.id), {});
  const [stockState, stockAction, stockPending] = useActionState<ActionState, FormData>(changeStock.bind(null, s.id), {});
  const low = s.stock !== null && s.stock <= s.lowStockAt;
  return (
    <div className="rule-b py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-[1.25rem] font-bold">{s.label}</h3>
        <p className={`tabular ${low ? "font-bold text-gourmet" : ""}`}>
          Stock: {s.stock === null ? <span className="font-normal text-ink-soft">sin control</span> : s.stock}
          {s.stock === 0 && " · AGOTADO (no se vende en la web)"}
          {low && s.stock !== 0 && " · stock bajo"}
        </p>
      </div>

      <form action={action} className="mt-2 grid grid-cols-2 items-end gap-x-4 gap-y-3 md:grid-cols-[minmax(0,1fr)_8rem_8rem_5rem_auto_auto]">
        <SizeFields s={s} />
        <div className="col-span-2 flex flex-wrap items-center gap-4 md:col-span-6">
          <button className={btn} disabled={pending}>
            Guardar
          </button>
          <Status state={state} pending={pending} />
          <span className="ml-auto">
            <ConfirmButton question={`¿Quitar la presentación ${s.label}? Su historial de stock también se borra.`} action={() => removePresentation(s.id)}>
              Quitar presentación
            </ConfirmButton>
          </span>
        </div>
      </form>

      <form action={stockAction} className="mt-4 grid grid-cols-2 items-end gap-x-4 gap-y-3 border-l-4 border-ink/20 pl-3 md:grid-cols-[11rem_7rem_minmax(0,1fr)_auto]">
        <label>
          <span className={label}>Movimiento de stock</span>
          <select name="reason" defaultValue="entrada" className={input}>
            <option value="entrada">Entrada (+)</option>
            <option value="salida">Salida / merma (−)</option>
            <option value="ajuste">Ajustar a (conteo)</option>
          </select>
        </label>
        <label>
          <span className={label}>Cantidad</span>
          <input name="qty" inputMode="numeric" required className={`${input} tabular`} />
        </label>
        <label className="col-span-2 md:col-span-1">
          <span className={label}>Motivo (opcional)</span>
          <input name="note" maxLength={200} placeholder="Ej. llegada de producción" className={input} />
        </label>
        <button className={btn} disabled={stockPending}>
          Registrar
        </button>
        <div className="col-span-2 flex flex-wrap items-center gap-4 md:col-span-4">
          <Status state={stockState} pending={stockPending} />
          {s.stock !== null && (
            <ConfirmButton className={quiet} question="¿Dejar de controlar el stock de esta presentación? Se venderá mientras esté marcada como disponible." action={() => stopTrackingStock(s.id)}>
              Dejar de controlar stock
            </ConfirmButton>
          )}
        </div>
      </form>
    </div>
  );
}

export function NewSizeForm({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(newPresentation.bind(null, productId), {});
  return (
    <form action={action} className="grid grid-cols-2 items-end gap-x-4 gap-y-3 md:grid-cols-[minmax(0,1fr)_8rem_8rem_5rem_auto_auto]">
      <SizeFields />
      <label className="col-span-2 md:col-span-2">
        <span className={label}>Stock inicial (vacío = sin control)</span>
        <input name="stock" inputMode="numeric" className={`${input} tabular`} />
      </label>
      <div className="col-span-2 flex flex-wrap items-center gap-4 md:col-span-4">
        <button className={primary} disabled={pending}>
          Añadir presentación
        </button>
        <Status state={state} pending={pending} />
      </div>
    </form>
  );
}

// ── Lots ────────────────────────────────────────────────────────────────

type Lot = { id: string; code: string; origin: string | null; variety: string | null; score: number | null; validated: boolean; active: boolean };

function LotFields({ l }: { l?: Lot }) {
  return (
    <>
      <label>
        <span className={label}>Código *</span>
        <input name="code" required maxLength={30} defaultValue={l?.code} placeholder="LOTE-001" className={`${input} uppercase`} />
      </label>
      <label>
        <span className={label}>Origen</span>
        <input name="origin" maxLength={120} defaultValue={l?.origin ?? ""} className={input} />
      </label>
      <label>
        <span className={label}>Variedad</span>
        <input name="variety" maxLength={120} defaultValue={l?.variety ?? ""} className={input} />
      </label>
      <label>
        <span className={label}>Puntaje</span>
        <input name="score" inputMode="numeric" defaultValue={l?.score ?? ""} className={`${input} tabular`} />
      </label>
      <label className={check}>
        <input type="checkbox" name="validated" defaultChecked={l?.validated ?? false} className={box} />
        Validado
      </label>
      <label className={check}>
        <input type="checkbox" name="active" defaultChecked={l?.active ?? true} className={box} />
        Activo
      </label>
    </>
  );
}

const lotGrid = "grid grid-cols-2 items-end gap-x-4 gap-y-3 md:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1fr)_5rem_auto_auto]";

export function LotRow({ l }: { l: Lot }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveLot.bind(null, l.id), {});
  return (
    <form action={action} className={`rule-b py-4 ${lotGrid}`}>
      <LotFields l={l} />
      <div className="col-span-2 flex flex-wrap items-center gap-4 md:col-span-6">
        <button className={btn} disabled={pending}>
          Guardar
        </button>
        <Status state={state} pending={pending} />
        <span className="ml-auto">
          <ConfirmButton question={`¿Borrar el lote ${l.code}?`} action={() => removeLot(l.id)}>
            Borrar lote
          </ConfirmButton>
        </span>
      </div>
    </form>
  );
}

export function NewLotForm({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(newLot.bind(null, productId), {});
  return (
    <form action={action} className={`py-4 ${lotGrid}`}>
      <LotFields />
      <div className="col-span-2 flex flex-wrap items-center gap-4 md:col-span-6">
        <button className={primary} disabled={pending}>
          Añadir lote
        </button>
        <Status state={state} pending={pending} />
      </div>
    </form>
  );
}
