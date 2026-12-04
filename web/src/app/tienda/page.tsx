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
  { id: "chocolate", label: "Chocolates", Icon: IconChocolate },
  { id: "otros", label: "Otros", Icon: IconShop },
];

function IconChocolate({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round">
      <rect x="7" y="4" width="18" height="24" rx="2" />
      <path d="M7 12 H25 M7 20 H25 M16 4 V28" />
    </svg>
  );
}

export default function TiendaPage({ searchParams }: PageProps<"/tienda">) {
  return (
    <PageShell title="Tienda" subtitle="Café, cacao y chocolates de alta calidad." image="/img/real/cafe-clasico.jpg">
      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-8 sm:py-14">
        <Suspense fallback={<p className="py-10 text-cafe-3">Cargando productos…</p>}>
          <Catalog searchParams={searchParams} />
        </Suspense>
        <p className="mt-12 max-w-[62ch] text-[1rem] text-cafe-3">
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
    `flex items-center gap-3 rounded-r-md px-3 py-2.5 text-[1rem] font-medium no-underline whitespace-nowrap ${on ? "border-l-2 border-dorado-2 bg-crema-2 font-semibold text-cafe" : "border-l-2 border-transparent text-cafe hover:bg-crema-2"}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <h2 className="text-[1.25rem] font-extrabold">Categorías</h2>
        <nav aria-label="Categorías" className="mt-3">
          <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1 lg:overflow-visible">
            <li>
              <Link href={link()} className={row(!active)} aria-current={!active ? "page" : undefined}>
                <IconShop className="h-5 w-5 shrink-0 text-dorado-2" /> Todo <span className="ml-auto pl-2 text-[0.85rem] opacity-70 tabular">{count()}</span>
              </Link>
            </li>
            {categories.map(({ id, label, Icon }) => (
              <li key={id}>
                <Link href={link(id)} className={row(active === id)} aria-current={active === id ? "page" : undefined}>
                  <Icon className="h-5 w-5 shrink-0 text-dorado-2" /> {label}
                  <span className="ml-auto pl-2 text-[0.85rem] opacity-70 tabular">{count(id)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link
          href={link(active, !onlyAvailable)}
          role="checkbox"
          aria-checked={onlyAvailable}
          className="mt-4 flex items-center gap-2 text-[0.98rem] text-cafe no-underline"
        >
          <span aria-hidden className={`grid h-5 w-5 place-items-center rounded border ${onlyAvailable ? "border-cafe bg-cafe text-crema" : "border-cafe-3"}`}>{onlyAvailable ? "✓" : ""}</span>
          Solo disponibles
        </Link>
        <div className="mt-6 hidden border-t border-kraft pt-4 text-[0.9rem] text-cafe-3 lg:block">
          <p className="font-semibold text-cafe-2">¿Cómo compro?</p>
          <p className="mt-1">Agrega productos a tu pedido y envíalo por WhatsApp. Te confirmamos total y envío.</p>
        </div>
      </aside>

      <div>
        <p className="text-cafe-3" aria-live="polite">{items.length} {items.length === 1 ? "producto" : "productos"}</p>
        {items.length ? (
          <ul className="mt-4 grid grid-cols-1 gap-5 min-[30rem]:grid-cols-2 xl:grid-cols-3">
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
