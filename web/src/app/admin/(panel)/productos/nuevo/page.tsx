import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { ProductInfoForm } from "../../product-forms";

export default function NewProductPage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando…</p>}>
      <NewProduct />
    </Suspense>
  );
}

async function NewProduct() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/productos" className="text-ink-soft">
        ← Productos
      </Link>
      <h1 className="mt-2 font-display text-[2.4rem] font-bold leading-none">Nuevo producto</h1>
      <ol className="mt-3 max-w-[64ch] list-decimal space-y-1 pl-5 text-ink-soft">
        <li><strong className="text-ink">Datos básicos</strong> (esta página).</li>
        <li>Fotos: aparecen al pulsar «Crear y seguir con fotos».</li>
        <li>Presentaciones, precios y stock.</li>
        <li>Marcar «Publicado» para que salga en la tienda.</li>
      </ol>
      <section className="sheet mt-6 px-4 py-4 sm:px-6">
        <ProductInfoForm />
      </section>
    </>
  );
}
