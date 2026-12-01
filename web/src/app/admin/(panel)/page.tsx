import Link from "next/link";
import { Suspense } from "react";
import type { Order } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";
import { formatDateTime } from "@/lib/dates";
import { formatCents } from "@/lib/money";
import { deliveryLabel, statusLabel } from "@/lib/order-labels";
import { adminViews, countByStatus, expireUnpaid, listOrders, searchOrders, todaySummary, type AdminView } from "@/lib/orders";
import { AutoRefresh } from "./auto-refresh";

export default function OrdersPage(props: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando pedidos…</p>}>
      <Orders {...props} />
    </Suspense>
  );
}

function isView(v: unknown): v is AdminView {
  return typeof v === "string" && v in adminViews;
}

async function Orders({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  await expireUnpaid();
  const { vista, q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const [counts, today] = await Promise.all([countByStatus(), todaySummary()]);
  const views = Object.entries(adminViews) as [AdminView, (typeof adminViews)[AdminView]][];
  const countOf = (v: AdminView) => adminViews[v].statuses.reduce((n, s) => n + (counts[s] ?? 0), 0);
  // Open on the first queue that needs someone.
  const view: AdminView = isView(vista) ? vista : countOf("revisar") ? "revisar" : "despachar";
  const rows = query ? await searchOrders(query) : await listOrders(view);

  return (
    <>
      <AutoRefresh />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-[2.4rem] font-bold leading-none">Pedidos</h1>
        <form role="search" action="/admin" className="flex w-full max-w-[24rem] items-end gap-2">
          <label className="flex-1">
            <span className="field-label">Buscar</span>
            <input
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Código, nombre o celular"
              className="block min-h-11 w-full border-b-2 border-ink bg-transparent px-1 text-[1.05rem] outline-none focus:border-orange"
            />
          </label>
          <button className="min-h-11 border-2 border-ink px-4 font-display text-[0.85rem] uppercase tracking-[0.12em] hover:bg-ink hover:text-paper">
            Buscar
          </button>
        </form>
      </div>

      <dl aria-label="Resumen de hoy" className="sheet mt-5 grid grid-cols-3 divide-x divide-ink/30">
        {[
          ["Vendido hoy", formatCents(today.paidCents)],
          ["Pagos de hoy", String(today.paidCount)],
          ["Pedidos nuevos hoy", String(today.newCount)],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col-reverse px-3 py-3 sm:px-5">
            <dt className="mt-1 text-[0.85rem] leading-tight text-ink-soft sm:text-[0.92rem]">{k}</dt>
            <dd className="tabular font-display text-[1.35rem] font-bold leading-none sm:text-[1.8rem]">{v}</dd>
          </div>
        ))}
      </dl>

      {query ? (
        <p className="mt-6">
          {rows.length} resultado{rows.length === 1 ? "" : "s"} para “{query}”.{" "}
          <Link href="/admin" className="text-ink underline">
            Ver todos
          </Link>
        </p>
      ) : (
        <nav aria-label="Filtrar pedidos" className="mt-6 flex flex-wrap gap-2">
          {views.map(([key, v]) => {
            const n = countOf(key);
            const active = key === view;
            const urgent = (key === "revisar" || key === "despachar") && n > 0;
            return (
              <Link
                key={key}
                href={`/admin?vista=${key}`}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 shrink-0 items-center gap-2 border-2 px-3.5 font-display text-[0.9rem] uppercase tracking-[0.1em] no-underline ${
                  active ? "border-ink bg-ink text-paper" : "border-ink/30 text-ink hover:border-ink"
                }`}
              >
                {v.label}
                <span
                  className={`tabular inline-grid min-w-6 place-items-center px-1.5 text-[0.85rem] ${
                    urgent ? "bg-orange text-night" : active ? "bg-paper/20" : "bg-paper-deep"
                  }`}
                >
                  {n}
                </span>
              </Link>
            );
          })}
        </nav>
      )}

      <OrderList rows={rows} />
    </>
  );
}

function OrderList({ rows }: { rows: Order[] }) {
  if (rows.length === 0) {
    return <p className="sheet mt-5 px-5 py-10 text-center text-ink-soft">No hay pedidos en esta lista.</p>;
  }
  return (
    <ul className="sheet mt-5">
      {rows.map((o) => (
        <li key={o.id} className="rule-b last:border-b-0">
          <Link
            href={`/admin/pedidos/${o.code}`}
            className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 px-4 py-3.5 text-ink no-underline hover:bg-paper-deep sm:grid-cols-[7rem_1fr_11rem_8rem_7rem] sm:items-center sm:px-6"
          >
            <span className="tabular font-display text-[1.1rem] font-bold">{o.code}</span>
            <span className="tabular text-right font-display text-[1.1rem] font-bold sm:order-last">{formatCents(o.totalCents)}</span>
            <span className="col-span-2 sm:col-span-1">
              <span className="block font-medium leading-snug">{o.customerName}</span>
              <span className="block text-[0.92rem] text-ink-soft">
                {deliveryLabel[o.delivery]}
                {o.city ? ` · ${o.city}` : ""}
                {o.docType === "factura" ? " · Factura" : ""}
              </span>
            </span>
            <span className="text-[0.95rem]">{statusLabel[o.status]}</span>
            <span className="text-right text-[0.92rem] text-ink-soft sm:text-left">{formatDateTime(o.createdAt)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
