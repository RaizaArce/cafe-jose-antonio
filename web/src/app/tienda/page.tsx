import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/v1/page-shell";
import { ProductCard } from "@/components/v1/product-card";
import type { ProductCategory } from "@/db/schema";
import { listPublicCatalog } from "@/lib/catalog";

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
  const chip = (on: boolean) =>
    `rounded-full border px-4 py-2 text-[0.98rem] font-medium no-underline ${on ? "border-cafe bg-cafe text-crema" : "border-kraft text-cafe hover:bg-crema-2"}`;

  return (
    <>
      <nav aria-label="Categorías" className="flex flex-wrap items-center gap-2">
        <a href={link()} className={chip(!active)} aria-current={!active ? "page" : undefined}>Todo</a>
        {categories.map((c) => (
          <a key={c.id} href={link(c.id)} className={chip(active === c.id)} aria-current={active === c.id ? "page" : undefined}>
            {c.label}
          </a>
        ))}
        <a href={link(active, !onlyAvailable)} className={`ml-auto ${chip(onlyAvailable)}`}>
          {onlyAvailable ? "✓ " : ""}Solo disponibles
        </a>
      </nav>
      <p className="mt-6 text-cafe-3" aria-live="polite">{items.length} productos</p>
      {items.length ? (
        <ul className="mt-4 grid grid-cols-1 gap-5 min-[30rem]:grid-cols-2 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </ul>
      ) : (
        <p className="py-10 text-cafe-2">No hay productos con ese filtro.</p>
      )}
    </>
  );
}
