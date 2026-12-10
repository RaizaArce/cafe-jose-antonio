import Link from "next/link";
import { Suspense } from "react";
import type { ProductCategory } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";
import { listAdminProducts } from "@/lib/products-admin";

export default function ProductsPage(props: PageProps<"/admin/productos">) {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando productos…</p>}>
      <Products searchParams={props.searchParams} />
    </Suspense>
  );
}

const CATEGORIES: { value: ProductCategory; label: string }[] = [
  { value: "cafe", label: "Café" },
  { value: "cacao", label: "Cacao" },
  { value: "chocolate", label: "Chocolates" },
  { value: "otros", label: "Otros" },
];
const catLabel = Object.fromEntries(CATEGORIES.map((c) => [c.value, c.label])) as Record<ProductCategory, string>;

const soles = (c: number) => `S/ ${(c / 100).toFixed(2)}`;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

const btn =
  "inline-flex min-h-11 items-center border-2 border-ink px-4 font-display text-[0.85rem] font-medium uppercase tracking-[0.12em] no-underline";

async function Products({ searchParams }: { searchParams: PageProps<"/admin/productos">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = one(sp.q).trim().toLowerCase();
  const cat = one(sp.categoria);
  const estado = one(sp.estado);
  const all = await listAdminProducts();
  const rows = all.filter(
    (p) =>
      (!q || p.name.toLowerCase().includes(q) || (p.code ?? "").toLowerCase().includes(q)) &&
      (!cat || p.category === cat) &&
      (!estado ||
        (estado === "publicado" && p.published) ||
        (estado === "oculto" && !p.published) ||
        (estado === "bajo" && p.low)),
  );
  const lowCount = all.filter((p) => p.low).length;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[2.4rem] font-bold leading-none">Productos</h1>
          <p className="mt-2 text-ink-soft">
            {all.length} productos · {all.filter((p) => p.published).length} publicados
            {lowCount > 0 && (
              <>
                {" · "}
                <Link href="/admin/productos?estado=bajo" className="font-medium text-gourmet">
                  {lowCount} con stock bajo
                </Link>
              </>
            )}
          </p>
        </div>
        <Link href="/admin/productos/nuevo" className={`${btn} bg-ink text-paper hover:bg-roast`}>
          + Nuevo producto
        </Link>
      </div>

      {one(sp.borrado) && (
        <p role="status" className="mt-4 border-l-4 border-ink bg-paper-deep px-3 py-2">
          Producto borrado.
        </p>
      )}

      <form className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_12rem_auto] sm:items-end" role="search">
        <label>
          <span className="field-label block">Buscar</span>
          <input name="q" defaultValue={one(sp.q)} placeholder="Nombre o código" className="min-h-11 w-full border-b-2 border-ink bg-transparent px-1 outline-none focus:border-orange" />
        </label>
        <label>
          <span className="field-label block">Categoría</span>
          <select name="categoria" defaultValue={cat} className="min-h-11 w-full border-b-2 border-ink bg-transparent px-1">
            <option value="">Todas</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="field-label block">Estado</span>
          <select name="estado" defaultValue={estado} className="min-h-11 w-full border-b-2 border-ink bg-transparent px-1">
            <option value="">Todos</option>
            <option value="publicado">Publicados</option>
            <option value="oculto">Ocultos</option>
            <option value="bajo">Stock bajo</option>
          </select>
        </label>
        <button className={`${btn} justify-center hover:bg-ink hover:text-paper`}>Filtrar</button>
      </form>

      <div className="sheet mt-5 overflow-x-auto">
        <table className="w-full min-w-[44rem] text-left">
          <thead>
            <tr className="rule-b text-[0.85rem] uppercase tracking-[0.08em] text-ink-soft">
              <th className="w-16 px-3 py-3 font-medium">Foto</th>
              <th className="px-3 py-3 font-medium">Producto</th>
              <th className="px-3 py-3 font-medium">Categoría</th>
              <th className="px-3 py-3 text-right font-medium">Desde</th>
              <th className="px-3 py-3 text-right font-medium">Stock</th>
              <th className="px-3 py-3 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="rule-b align-middle">
                <td className="px-3 py-2">
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image} alt="" className="h-12 w-12 border border-ink/30 bg-paper-deep object-contain" />
                  ) : (
                    <span className="grid h-12 w-12 place-items-center border border-dashed border-ink/40 text-[0.7rem] text-ink-soft">sin foto</span>
                  )}
                </td>
                <td className="px-3 py-2">
                  <Link href={`/admin/productos/${p.id}`} className="font-medium text-ink">
                    {p.name}
                  </Link>
                  <span className="block text-[0.85rem] text-ink-soft">
                    {p.code ?? "sin código"} · {p.sizes} {p.sizes === 1 ? "presentación" : "presentaciones"}
                  </span>
                </td>
                <td className="px-3 py-2">{p.category ? catLabel[p.category] : "—"}</td>
                <td className="tabular px-3 py-2 text-right">{p.fromCents !== null ? soles(p.fromCents) : <span className="text-ink-soft">por confirmar</span>}</td>
                <td className={`tabular px-3 py-2 text-right ${p.low ? "font-bold text-gourmet" : ""}`}>
                  {p.stock === null ? <span className="font-normal text-ink-soft">sin control</span> : p.stock}
                  {p.low && <span className="block text-[0.8rem] font-normal">stock bajo</span>}
                </td>
                <td className="px-3 py-2">{p.published ? "Publicado" : <span className="text-ink-soft">Oculto</span>}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-ink-soft">
                  No hay productos con ese filtro.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
