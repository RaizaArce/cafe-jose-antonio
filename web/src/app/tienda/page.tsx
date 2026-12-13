import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/v1/page-shell";
import { ProductCard } from "@/components/v1/product-card";
import type { ProductCategory } from "@/db/schema";
import { listPublicCatalog } from "@/lib/catalog";
import Link from "next/link";
import { IconCacao, IconCup, IconShop } from "@/components/v1/icons";

export const metadata: Metadata = {
  title: "Tienda · Café & Cacao José Antonio",
  description: "Café de San Ignacio, cacao y chocolates peruanos. Compra por WhatsApp.",
};

const categories: { id: ProductCategory; label: string; Icon: typeof IconCup }[] = [
  { id: "cafe", label: "Café", Icon: IconCup },
  { id: "cacao", label: "Cacao", Icon: IconCacao },
  { id: "chocolate", label: "Chocolates", Icon: IconCacao },
  { id: "otros", label: "Otros", Icon: IconShop },
];

/** Products per page: full rows with 2, 3 or 4 columns. */
const PAGE_SIZE = 24;

export default function TiendaPage({ searchParams }: PageProps<"/tienda">) {
  return (
    <PageShell compactFooter title="Tienda" subtitle="Café, cacao y chocolates de alta calidad" image="/img/stock/taza-cafe-granos.jpg" imagePosition="50% 45%">
      <div className="v1-wrap pb-[clamp(4rem,3rem+5vw,8rem)] pt-10 sm:pt-12">
        <Suspense fallback={<p className="py-10 text-cafe-3">Cargando productos…</p>}>
          <Catalog searchParams={searchParams} />
        </Suspense>
        <p className="mt-14 max-w-[62ch] border-t border-kraft pt-6 text-[0.9375rem] text-cafe-3">
          Pagas con Yape o transferencia; verificamos el pago y te confirmamos por WhatsApp. El envío a todo el Perú se
          coordina contigo. Los precios son referenciales hasta su confirmación.
        </p>
      </div>
    </PageShell>
  );
}

async function Catalog({ searchParams }: { searchParams: PageProps<"/tienda">["searchParams"] }) {
  const { categoria, disponibles, pagina } = await searchParams;
  const active = categories.find((c) => c.id === categoria)?.id;
  const onlyAvailable = disponibles === "1";
  // Kept together by category, in the panel's order within each one. Without
  // a category, a product goes to "Otros" so that no filter loses it.
  const order = categories.map((c) => c.id);
  const all = (await listPublicCatalog())
    .map((p) => ({ ...p, category: p.category ?? ("otros" as const) }))
    .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
  const items = all.filter((p) => (!active || p.category === active) && (!onlyAvailable || p.available));

  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(pagina)) || 1));
  const shown = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const link = (cat?: string, avail = onlyAvailable, n = 1) => {
    const q = new URLSearchParams();
    if (cat) q.set("categoria", cat);
    if (avail) q.set("disponibles", "1");
    if (n > 1) q.set("pagina", String(n));
    const s = q.toString();
    return s ? `/tienda?${s}` : "/tienda";
  };
  const count = (cat?: string) => all.filter((p) => (!cat || p.category === cat) && (!onlyAvailable || p.available)).length;
  const row = (on: boolean) =>
    `flex min-h-11 items-center gap-3 whitespace-nowrap rounded-full px-4 text-[0.9375rem] no-underline transition-colors max-lg:border lg:rounded-xl lg:px-3 ${on ? "bg-dorado font-bold text-cafe max-lg:border-dorado" : "font-medium text-cafe-2 hover:bg-crema-2 hover:text-cafe max-lg:border-kraft max-lg:bg-white"}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
      <aside className="min-w-0 lg:sticky lg:top-32 lg:self-start lg:rounded-2xl lg:border lg:border-kraft lg:bg-white lg:p-5 lg:shadow-[0_8px_24px_-14px_rgb(46_26_13/0.18)]">
        <h2 className="font-serif text-[1.125rem] font-bold text-cafe">Categorías</h2>
        <nav aria-label="Categorías" className="mt-3">
          <ul className="v1-scroll-x -mx-5 flex gap-2 px-5 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
            <li className="shrink-0">
              <Link href={link()} className={row(!active)} aria-current={!active ? "page" : undefined}>
                <IconShop className="h-5 w-5 shrink-0" /> Todo <span className="ml-auto pl-1 text-[0.8125rem] opacity-70 tnum">{count()}</span>
              </Link>
            </li>
            {categories.filter((c) => c.id === active || all.some((p) => p.category === c.id)).map(({ id, label, Icon }) => (
              <li key={id} className="shrink-0">
                <Link href={link(id)} className={row(active === id)} aria-current={active === id ? "page" : undefined}>
                  <Icon className="h-5 w-5 shrink-0" />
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
        <div className="mt-6 hidden border-t border-kraft pt-5 text-[0.875rem] text-cafe-3 lg:block">
          <p className="font-semibold text-cafe">¿Cómo compro?</p>
          <p className="mt-1">Agrega productos a tu pedido y envíalo por WhatsApp. Te confirmamos total y envío.</p>
        </div>
      </aside>

      <div className="min-w-0">
        <p className="text-[0.875rem] text-cafe-3" aria-live="polite">{items.length} {items.length === 1 ? "producto" : "productos"}{pages > 1 && ` · página ${page} de ${pages}`}</p>
        {items.length ? (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {shown.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </ul>
        ) : (
          <p className="py-10 text-cafe-2">No hay productos con ese filtro.</p>
        )}
        {pages > 1 && (
          <nav aria-label="Páginas de productos" className="mt-10">
            <ul className="flex flex-wrap justify-center gap-2">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <li key={n}>
                  <Link
                    href={link(active, onlyAvailable, n)}
                    aria-label={`Página ${n}`}
                    aria-current={n === page ? "page" : undefined}
                    className={`tnum grid h-11 min-w-11 place-items-center rounded-full border px-3 no-underline ${n === page ? "border-dorado bg-dorado font-bold text-cafe" : "border-kraft bg-white text-cafe-2 hover:bg-crema-2"}`}
                  >
                    {n}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}
