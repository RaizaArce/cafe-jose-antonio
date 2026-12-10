import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { limaDate, limaDayStart } from "@/lib/lima-date";
import { stockHistory } from "@/lib/sales";
import { Thumb } from "../thumb";

export default function StockPage(props: PageProps<"/admin/stock">) {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando…</p>}>
      <Stock searchParams={props.searchParams} />
    </Suspense>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const fmt = new Intl.DateTimeFormat("es-PE", { dateStyle: "short", timeStyle: "short", timeZone: "America/Lima" });
const REASON: Record<string, string> = { entrada: "Entrada", salida: "Salida / merma", ajuste: "Ajuste", venta: "Venta", anulacion: "Venta anulada" };

async function Stock({ searchParams }: { searchParams: PageProps<"/admin/stock">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const desde = one(sp.desde) || limaDate(30);
  const hasta = one(sp.hasta) || limaDate();
  const reason = one(sp.tipo);
  const q = one(sp.q).trim();
  const from = limaDayStart(desde) ?? limaDayStart(limaDate(30))!;
  const to = new Date((limaDayStart(hasta) ?? limaDayStart(limaDate())!).getTime() + 86400000);
  const rows = await stockHistory({ from, to, reason: reason || undefined, q: q || undefined });
  const field = "min-h-11 w-full border-b-2 border-ink bg-transparent px-1 outline-none focus:border-orange";

  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Historial de stock</h1>
      <p className="mt-2 max-w-[70ch] text-ink-soft">Cada entrada, salida, ajuste y venta, con quién la hizo. Para cambiar el stock, entra al producto.</p>

      <form className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-[10rem_10rem_12rem_minmax(0,1fr)_auto] md:items-end" role="search">
        <label>
          <span className="field-label block">Desde</span>
          <input type="date" name="desde" defaultValue={desde} className={field} />
        </label>
        <label>
          <span className="field-label block">Hasta</span>
          <input type="date" name="hasta" defaultValue={hasta} className={field} />
        </label>
        <label>
          <span className="field-label block">Tipo</span>
          <select name="tipo" defaultValue={reason} className={field}>
            <option value="">Todos</option>
            {Object.entries(REASON).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="col-span-2 md:col-span-1">
          <span className="field-label block">Producto</span>
          <input name="q" defaultValue={q} className={field} />
        </label>
        <button className="col-span-2 min-h-11 border-2 border-ink px-4 font-display text-[0.85rem] font-medium uppercase tracking-[0.12em] hover:bg-ink hover:text-paper md:col-span-1">Filtrar</button>
      </form>

      <div className="sheet mt-5 overflow-x-auto">
        <table className="w-full min-w-[50rem] text-left">
          <thead>
            <tr className="rule-b text-[0.85rem] uppercase tracking-[0.08em] text-ink-soft">
              <th className="px-3 py-3 font-medium">Fecha</th>
              <th className="px-3 py-3 font-medium">Producto</th>
              <th className="px-3 py-3 font-medium">Tipo</th>
              <th className="px-3 py-3 text-right font-medium">Cambio</th>
              <th className="px-3 py-3 text-right font-medium">Queda</th>
              <th className="px-3 py-3 font-medium">Por</th>
              <th className="px-3 py-3 font-medium">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id} className="rule-b">
                <td className="tabular px-3 py-2">{fmt.format(m.createdAt)}</td>
                <td className="px-3 py-2">
                  <Link href={`/admin/productos/${m.productId}#presentaciones`} className="flex items-center gap-3">
                    <Thumb src={m.image} size="h-9 w-9" />
                    {m.name} · {m.label}
                  </Link>
                </td>
                <td className="px-3 py-2">{REASON[m.reason]}</td>
                <td className={`tabular px-3 py-2 text-right ${m.delta < 0 ? "text-gourmet" : ""}`}>{m.delta > 0 ? `+${m.delta}` : m.delta}</td>
                <td className="tabular px-3 py-2 text-right">{m.stockAfter}</td>
                <td className="px-3 py-2">{m.by ?? "Web"}</td>
                <td className="px-3 py-2 text-ink-soft">
                  {m.orderCode ? (
                    <Link href={`/admin/ventas/${m.orderCode}`} className="tabular">
                      {m.orderCode}
                    </Link>
                  ) : (
                    m.note ?? ""
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-ink-soft">
                  Sin movimientos en este periodo.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
