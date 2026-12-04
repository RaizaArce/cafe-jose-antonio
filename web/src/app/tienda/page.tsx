import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/v1/page-shell";
import { ProductCard } from "@/components/v1/product-card";
import type { ProductCategory } from "@/db/schema";
import { listPublicCatalog } from "@/lib/catalog";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Tienda · Café & Cacao José Antonio",
  description: "Café de San Ignacio, cacao y chocolates peruanos. Compra por WhatsApp.",
};

const categories: { id: ProductCategory; label: string }[] = [
  { id: "cafe", label: "Café" },
  { id: "cacao", label: "Cacao" },
  { id: "chocolate", label: "Chocolates" },
  { id: "otros", label: "Otros" },
];

export default function TiendaPage({ searchParams }: PageProps<"/tienda">) {
  return (
    <PageShell title="Tienda" eyebrow="Compra por WhatsApp" subtitle="Café, cacao y chocolates de alta calidad.">
      <div className="v1-wrap pb-[clamp(4rem,3rem+5vw,8rem)] pt-10 sm:pt-12">
        <Suspense fallback={<p className="py-10 text-cafe-3">Cargando productos…</p>}>
          <Catalog searchParams={searchParams} />
        </Suspense>
        <p className="mt-16 max-w-[62ch] border-t border-kraft pt-6 text-[0.9375rem] text-cafe-3">
          Pagas con Yape o transferencia; verificamos el pago y te confirmamos por WhatsApp. El envío a todo el Perú se
          coordina contigo. Los precios son referenciales hasta su confirmación.
        </p>
      </div>
    </PageShell>
  );
}

async function Catalog({ searchParams }: { searchParams: PageProps<"/tienda">["searchParams"] }) {
  const { categoria, disponibles } = await searchParams;
  const active = categories.find((c) => c.id === categoria)?.id;
  const onlyAvailable = disponibles === "1";
  const all = await listPublicCatalog();
  const items = all.filter((p) => (!active || p.category === active) && (!onlyAvailable || p.available));

  const link = (cat?: string, avail = onlyAvailable) => {
    const q = new URLSearchParams();
    if (cat) q.set("categoria", cat);
    if (avail) q.set("disponibles", "1");
    const s = q.toString();
    return s ? `/tienda?${s}` : "/tienda";
  };
  const count = (cat?: string) => all.filter((p) => (!cat || p.category === cat) && (!onlyAvailable || p.available)).length;
  const row = (on: boolean) =>
    `flex items-center gap-3 whitespace-nowrap no-underline max-lg:min-h-10 max-lg:rounded-[4px] max-lg:border max-lg:px-4 lg:-ml-px lg:border-l-2 lg:py-2 lg:pl-4 text-[0.9375rem] ${on ? "font-semibold text-cafe max-lg:border-cafe max-lg:bg-cafe max-lg:text-crema lg:border-dorado" : "font-normal text-cafe-3 hover:text-cafe max-lg:border-kraft lg:border-transparent"}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
      <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <p className="v1-eyebrow">Categorías</p>
        <nav aria-label="Categorías" className="mt-3">
          <ul className="v1-scroll-x -mx-5 flex gap-2 px-5 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-l lg:border-kraft lg:px-0">
            <li className="shrink-0">
              <Link href={link()} className={row(!active)} aria-current={!active ? "page" : undefined}>
                Todo <span className="ml-auto pl-1 text-[0.8125rem] opacity-70 tnum">{count()}</span>
              </Link>
            </li>
            {categories.map(({ id, label }) => (
              <li key={id} className="shrink-0">
                <Link href={link(id)} className={row(active === id)} aria-current={active === id ? "page" : undefined}>
                  {label}
                  <span className="ml-auto pl-1 text-[0.8125rem] opacity-70 tnum">{count(id)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link
          href={link(active, !onlyAvailable)}
          role="checkbox"
          aria-checked={onlyAvailable}
          className="mt-5 flex min-h-11 items-center gap-2.5 text-[0.9375rem] text-cafe no-underline"
        >
          <span aria-hidden className={`grid h-[1.125rem] w-[1.125rem] place-items-center rounded-[3px] border text-[0.75rem] ${onlyAvailable ? "border-cafe bg-cafe text-crema" : "border-cafe-3"}`}>{onlyAvailable ? "✓" : ""}</span>
          Solo disponibles
        </Link>
        <div className="mt-8 hidden border-t border-kraft pt-5 text-[0.875rem] text-cafe-3 lg:block">
          <p className="font-semibold text-cafe">¿Cómo compro?</p>
          <p className="mt-1">Agrega productos a tu pedido y envíalo por WhatsApp. Te confirmamos total y envío.</p>
        </div>
      </aside>

      <div className="min-w-0">
        <p className="text-[0.875rem] text-cafe-3" aria-live="polite">{items.length} {items.length === 1 ? "producto" : "productos"}</p>
        {items.length ? (
          <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8">
            {items.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </ul>
        ) : (
          <p className="py-10 text-cafe-2">No hay productos con ese filtro.</p>
        )}
      </div>
    </div>
  );
}
