import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { productChecklist } from "@/lib/product-checklist";
import { getAdminProduct, recentMovements, type StockReason } from "@/lib/products-admin";
import { DeleteProductForm, LotRow, NewLotForm, NewSizeForm, PhotoManager, ProductInfoForm, SizeRow } from "../../product-forms";

export default function ProductPage(props: PageProps<"/admin/productos/[id]">) {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando producto…</p>}>
      <Product {...props} />
    </Suspense>
  );
}

const REASON: Record<StockReason, string> = {
  entrada: "Entrada",
  salida: "Salida",
  ajuste: "Ajuste",
  venta: "Venta",
  anulacion: "Venta anulada",
};

const fmt = new Intl.DateTimeFormat("es-PE", { dateStyle: "short", timeStyle: "short", timeZone: "America/Lima" });

function Section({ id, title, intro, children }: { id: string; title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="sheet mt-6 px-4 py-4 sm:px-6">
      <h2 id={id} className="font-display text-[1.5rem] font-bold">
        {title}
      </h2>
      {intro && <p className="mt-1 max-w-[70ch] text-ink-soft">{intro}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

async function Product({ params, searchParams }: PageProps<"/admin/productos/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const data = await getAdminProduct(id);
  if (!data) notFound();
  const { product: p, sizes, photos, lots, hasOrders } = data;
  const created = (await searchParams).nuevo;
  const moves = await recentMovements(sizes.map((s) => s.id));
  const sizeLabel = Object.fromEntries(sizes.map((s) => [s.id, s.label]));
  const checklist = productChecklist(p, sizes, photos.length);
  const left = checklist.filter((c) => !c.done).length;

  return (
    <>
      <Link href="/admin/productos" className="text-ink-soft">
        ← Productos
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-[2.4rem] font-bold leading-none">{p.name}</h1>
        {p.published ? (
          <a href={`/tienda/${p.id}`} target="_blank" rel="noreferrer" className="text-ink">
            Ver en la tienda ↗
          </a>
        ) : (
          <span className="text-ink-soft">Oculto: no se ve en la tienda</span>
        )}
      </div>
      {created && (
        <p role="status" className="mt-4 border-l-4 border-ink bg-paper-deep px-3 py-2">
          Producto creado. Ahora sube sus fotos y añade sus presentaciones. Márcalo como «Publicado» cuando esté listo.
        </p>
      )}
      <section aria-label="Qué le falta" className={`mt-4 border-l-4 px-4 py-3 ${left ? "border-yellow bg-paper-deep" : "border-ink bg-paper-deep"}`}>
        <p className="font-medium">{left ? `Le falta${left === 1 ? "" : "n"} ${left} paso${left === 1 ? "" : "s"} para estar completo:` : "Completo: ya se ve en la tienda."}</p>
        <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
          {checklist.map((c) => (
            <li key={c.label}>
              {c.done ? (
                <span className="text-ink-soft">✅ {c.label}</span>
              ) : (
                <a href={c.href} className="font-medium">
                  ⬜ {c.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>
      <nav aria-label="Secciones" className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[0.95rem]">
        <a href="#datos">Datos</a>
        <a href="#fotos">Fotos ({photos.length})</a>
        <a href="#presentaciones">Presentaciones y stock ({sizes.length})</a>
        <a href="#lotes">Lotes ({lots.length})</a>
      </nav>

      <Section id="datos" title="Datos">
        <ProductInfoForm product={p} />
      </Section>

      <Section id="fotos" title="Fotos">
        <PhotoManager productId={p.id} photos={photos.map((f) => ({ id: f.id, url: f.url }))} legacyImage={p.image} />
      </Section>

      <Section
        id="presentaciones"
        title="Presentaciones, precios y stock"
        intro={
          <>
            Deja el precio vacío si está por confirmar; marca «Precio validado» solo cuando la empresa lo apruebe. Con stock en 0 la presentación sale como agotada en la tienda.
          </>
        }
      >
        {sizes.length === 0 && <p className="text-ink-soft">Aún no tiene presentaciones: la tienda lo mostrará sin opciones de compra.</p>}
        {sizes.map((s) => (
          <SizeRow key={s.id} s={s} />
        ))}
        <h3 className="mt-6 font-display text-[1.2rem] font-bold">Añadir presentación</h3>
        <div className="mt-2">
          <NewSizeForm productId={p.id} />
        </div>

        {moves.length > 0 && (
          <details className="mt-6">
            <summary className="min-h-11 cursor-pointer py-2 font-medium">Últimos movimientos de stock ({moves.length})</summary>
            <div className="overflow-x-auto">
              <table className="mt-2 w-full min-w-[36rem] text-left text-[0.95rem]">
                <thead>
                  <tr className="rule-b text-ink-soft">
                    <th className="py-2 pr-3 font-medium">Fecha</th>
                    <th className="py-2 pr-3 font-medium">Presentación</th>
                    <th className="py-2 pr-3 font-medium">Tipo</th>
                    <th className="py-2 pr-3 text-right font-medium">Cambio</th>
                    <th className="py-2 pr-3 text-right font-medium">Queda</th>
                    <th className="py-2 pr-3 font-medium">Por / motivo</th>
                  </tr>
                </thead>
                <tbody>
                  {moves.map((m) => (
                    <tr key={m.id} className="rule-b">
                      <td className="tabular py-2 pr-3">{fmt.format(m.createdAt)}</td>
                      <td className="py-2 pr-3">{sizeLabel[m.presentationId]}</td>
                      <td className="py-2 pr-3">{REASON[m.reason]}</td>
                      <td className="tabular py-2 pr-3 text-right">{m.delta > 0 ? `+${m.delta}` : m.delta}</td>
                      <td className="tabular py-2 pr-3 text-right">{m.stockAfter}</td>
                      <td className="py-2 pr-3">
                        {m.by ?? "—"}
                        {m.note && <span className="text-ink-soft"> · {m.note}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </Section>

      <Section id="lotes" title="Lotes" intro="Un lote solo aparece en la web cuando está marcado como «Validado» y «Activo». El puntaje es del lote, nunca de la marca.">
        {lots.map((l) => (
          <LotRow key={l.id} l={l} />
        ))}
        <h3 className="mt-4 font-display text-[1.2rem] font-bold">Añadir lote</h3>
        <NewLotForm productId={p.id} />
      </Section>

      <Section id="borrar" title="Borrar producto">
        <DeleteProductForm id={p.id} hasOrders={hasOrders} />
      </Section>
    </>
  );
}
