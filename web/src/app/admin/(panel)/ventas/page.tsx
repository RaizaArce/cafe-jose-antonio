import Link from "next/link";
import { Suspense } from "react";
import type { OrderStatus } from "@/db/schema";
import { requireStaff } from "@/lib/admin-auth";
import { paymentMethodLabel } from "@/lib/order-labels";
import { limaDate, limaDayStart } from "@/lib/lima-date";
import { listSales } from "@/lib/sales";

export default function SalesPage(props: PageProps<"/admin/ventas">) {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando ventas…</p>}>
      <Sales searchParams={props.searchParams} />
    </Suspense>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const soles = (c: number) => `S/ ${(c / 100).toFixed(2)}`;
const fmt = new Intl.DateTimeFormat("es-PE", { dateStyle: "short", timeStyle: "short", timeZone: "America/Lima" });

const CHANNEL: Record<string, string> = { tienda: "Tienda", whatsapp: "WhatsApp", web: "Web", agente: "WhatsApp (IA)" };
const STATE: Record<OrderStatus, string> = {
  pendiente_pago: "Pendiente de pago",
  pago_en_revision: "Pago en revisión",
  pagado: "Pagado",
  preparando: "Pagado · preparando",
  enviado: "Pagado · enviado",
  listo_recojo: "Pagado · por recoger",
  entregado: "Entregado",
  cancelado: "Anulado",
};
const PAID: OrderStatus[] = ["pagado", "preparando", "enviado", "listo_recojo", "entregado"];

async function Sales({ searchParams }: { searchParams: PageProps<"/admin/ventas">["searchParams"] }) {
  await requireStaff();
  const sp = await searchParams;
  const today = limaDate();
  const desde = one(sp.desde) || today;
  const hasta = one(sp.hasta) || desde;
  const from = limaDayStart(desde) ?? limaDayStart(today)!;
  const to = new Date((limaDayStart(hasta) ?? from).getTime() + 24 * 3600 * 1000);
  const channel = one(sp.canal);
  const status = one(sp.estado);
  const q = one(sp.q).trim();
  const rows = await listSales({ from, to, channel: channel || undefined, status: status || undefined, q: q || undefined });

  const paid = rows.filter((r) => PAID.includes(r.status));
  const total = paid.reduce((n, r) => n + r.totalCents, 0);
  const byMethod = new Map<string, number>();
  for (const r of paid) byMethod.set(r.method ?? "otro", (byMethod.get(r.method ?? "otro") ?? 0) + r.totalCents);
  const pendingN = rows.filter((r) => r.status === "pendiente_pago" || r.status === "pago_en_revision").length;

  const quick = limaDate;
  const field = "min-h-11 w-full border-b-2 border-ink bg-transparent px-1 outline-none focus:border-orange";

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-[2.4rem] font-bold leading-none">Ventas</h1>
        <Link href="/admin/ventas/nueva" className="inline-flex min-h-11 items-center border-2 border-ink bg-ink px-4 font-display text-[0.85rem] font-medium uppercase tracking-[0.12em] text-paper no-underline hover:bg-roast">
          + Nueva venta
        </Link>
      </div>

      <nav aria-label="Periodo" className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
        <Link href="/admin/ventas">Hoy</Link>
        <Link href={`/admin/ventas?desde=${quick(1)}&hasta=${quick(1)}`}>Ayer</Link>
        <Link href={`/admin/ventas?desde=${quick(6)}&hasta=${today}`}>Últimos 7 días</Link>
        <Link href={`/admin/ventas?desde=${today.slice(0, 8)}01&hasta=${today}`}>Este mes</Link>
      </nav>

      <form className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-[10rem_10rem_9rem_10rem_minmax(0,1fr)_auto] md:items-end" role="search">
        <label>
          <span className="field-label block">Desde</span>
          <input type="date" name="desde" defaultValue={desde} className={field} />
        </label>
        <label>
          <span className="field-label block">Hasta</span>
          <input type="date" name="hasta" defaultValue={hasta} className={field} />
        </label>
        <label>
          <span className="field-label block">Canal</span>
          <select name="canal" defaultValue={channel} className={field}>
            <option value="">Todos</option>
            <option value="tienda">Tienda</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="agente">WhatsApp (IA)</option>
            <option value="web">Web</option>
          </select>
        </label>
        <label>
          <span className="field-label block">Estado</span>
          <select name="estado" defaultValue={status} className={field}>
            <option value="">Todos</option>
            <option value="pendiente">Pendientes</option>
            <option value="pagado">Pagados</option>
            <option value="entregado">Entregados</option>
            <option value="anulado">Anulados</option>
          </select>
        </label>
        <label className="col-span-2 md:col-span-1">
          <span className="field-label block">Buscar</span>
          <input name="q" defaultValue={q} placeholder="N.º, cliente o celular" className={field} />
        </label>
        <button className="col-span-2 min-h-11 border-2 border-ink px-4 font-display text-[0.85rem] font-medium uppercase tracking-[0.12em] hover:bg-ink hover:text-paper md:col-span-1">Filtrar</button>
      </form>

      <dl className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="sheet px-4 py-3">
          <dt className="text-ink-soft">Total cobrado</dt>
          <dd className="tabular font-display text-[1.6rem] font-bold">{soles(total)}</dd>
        </div>
        <div className="sheet px-4 py-3">
          <dt className="text-ink-soft">Ventas pagadas</dt>
          <dd className="tabular font-display text-[1.6rem] font-bold">{paid.length}</dd>
        </div>
        <div className="sheet px-4 py-3">
          <dt className="text-ink-soft">Pendientes de pago</dt>
          <dd className={`tabular font-display text-[1.6rem] font-bold ${pendingN ? "text-gourmet" : ""}`}>{pendingN}</dd>
        </div>
        <div className="sheet px-4 py-3">
          <dt className="text-ink-soft">Por método</dt>
          <dd className="text-[0.9rem]">
            {[...byMethod].map(([m, c]) => (
              <span key={m} className="block tabular">
                {paymentMethodLabel[m as keyof typeof paymentMethodLabel] ?? "Otro"}: {soles(c)}
              </span>
            ))}
            {byMethod.size === 0 && "—"}
          </dd>
        </div>
      </dl>

      <div className="sheet mt-5 overflow-x-auto">
        <table className="w-full min-w-[46rem] text-left">
          <thead>
            <tr className="rule-b text-[0.85rem] uppercase tracking-[0.08em] text-ink-soft">
              <th className="px-3 py-3 font-medium">N.º</th>
              <th className="px-3 py-3 font-medium">Fecha</th>
              <th className="px-3 py-3 font-medium">Canal</th>
              <th className="px-3 py-3 font-medium">Cliente</th>
              <th className="px-3 py-3 font-medium">Estado</th>
              <th className="px-3 py-3 text-right font-medium">Total</th>
              <th className="px-3 py-3 font-medium">Registró</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.code} className={`rule-b ${r.status === "cancelado" ? "text-ink-soft line-through" : ""}`}>
                <td className="px-3 py-2">
                  <Link href={`/admin/ventas/${r.code}`} className="tabular font-medium">
                    {r.code}
                  </Link>
                </td>
                <td className="tabular px-3 py-2">{fmt.format(r.createdAt)}</td>
                <td className="px-3 py-2">{CHANNEL[r.source] ?? r.source}</td>
                <td className="px-3 py-2">{r.customerName}</td>
                <td className={`px-3 py-2 ${r.status === "pendiente_pago" ? "font-medium text-gourmet" : ""}`}>{STATE[r.status]}</td>
                <td className="tabular px-3 py-2 text-right">{soles(r.totalCents)}</td>
                <td className="px-3 py-2">{r.by ?? "—"}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-ink-soft">
                  No hay ventas en este periodo.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
