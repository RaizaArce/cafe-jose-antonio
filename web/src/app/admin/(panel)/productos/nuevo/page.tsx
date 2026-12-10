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
      <p className="mt-2 max-w-[64ch] text-ink-soft">Primero los datos básicos. Después de crearlo podrás subir fotos y añadir presentaciones, precios y stock.</p>
      <section className="sheet mt-6 px-4 py-4 sm:px-6">
        <ProductInfoForm />
      </section>
    </>
  );
}
