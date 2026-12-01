import { Suspense } from "react";
import type { Product } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";
import { listProducts } from "@/lib/catalog";
import { ProductRow } from "../catalog-forms";

export default function ProductsPage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando productos…</p>}>
      <Products />
    </Suspense>
  );
}

const groups: { kind: Product["kind"]; title: string }[] = [
  { kind: "cafe", title: "Cafés" },
  { kind: "cacao", title: "Cacao" },
  { kind: "regalo", title: "Boxes de regalo" },
];

async function Products() {
  await requireAdmin();
  const products = await listProducts();
  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Productos</h1>
      <p className="mt-2 max-w-[60ch] text-ink-soft">
        Cambia el precio o marca un producto como agotado. La web y los pedidos nuevos usan estos datos al instante; los
        pedidos ya registrados conservan su precio.
      </p>
      <div className="mt-6 space-y-6">
        {groups.map((g) => (
          <section key={g.kind} aria-labelledby={`grupo-${g.kind}`} className="sheet px-4 py-2 sm:px-6">
            <h2 id={`grupo-${g.kind}`} className="rule-b py-3 font-display text-[1.4rem] font-bold">
              {g.title}
            </h2>
            {products
              .filter((p) => p.kind === g.kind)
              .map((p) => (
                <ProductRow key={p.id} id={p.id} name={p.name} priceCents={p.priceCents} available={p.available} />
              ))}
          </section>
        ))}
      </div>
    </>
  );
}
