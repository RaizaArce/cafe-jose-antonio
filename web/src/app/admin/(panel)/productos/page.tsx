import { Suspense } from "react";
import type { ProductCategory } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";
import { listPublicCatalog } from "@/lib/catalog";
import { PresentationRow } from "../catalog-forms";

export default function ProductsPage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando productos…</p>}>
      <Products />
    </Suspense>
  );
}

const groups: { category: ProductCategory; title: string }[] = [
  { category: "cafe", title: "Café" },
  { category: "cacao", title: "Cacao" },
  { category: "chocolate", title: "Chocolates" },
  { category: "otros", title: "Otros" },
];

// One row per presentation (spec 4.3). An empty price is shown on the site
// as "por confirmar"; only prices marked "Validado" are final.
async function Products() {
  await requireAdmin();
  const products = await listPublicCatalog();
  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Productos</h1>
      <p className="mt-2 max-w-[64ch] text-ink-soft">
        Precio y disponibilidad por presentación. Deja el precio vacío si aún está por confirmar, y marca{" "}
        <strong className="text-ink">Validado</strong> solo cuando la empresa lo apruebe.
      </p>
      <div className="mt-6 space-y-6">
        {groups.map((g) => (
          <section key={g.category} aria-labelledby={`grupo-${g.category}`} className="sheet px-4 py-2 sm:px-6">
            <h2 id={`grupo-${g.category}`} className="rule-b py-3 font-display text-[1.4rem] font-bold">
              {g.title}
            </h2>
            {products
              .filter((p) => p.category === g.category)
              .map((p) => (
                <div key={p.id} className="rule-b py-3">
                  <p className="font-medium">
                    <span className="tabular mr-2 text-ink-soft">{p.code}</span>
                    {p.name}
                  </p>
                  {p.presentations.map((s) => (
                    <PresentationRow key={s.id} {...s} />
                  ))}
                </div>
              ))}
          </section>
        ))}
      </div>
    </>
  );
}
