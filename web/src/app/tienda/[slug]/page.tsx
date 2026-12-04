import Link from "next/link";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { V1Footer } from "@/components/v1/footer";
import { V1Header } from "@/components/v1/header";
import { ProductBuy } from "@/components/v1/product-buy";
import { getPublicProduct } from "@/lib/catalog";

export async function generateMetadata({ params }: PageProps<"/tienda/[slug]">): Promise<Metadata> {
  const p = await getPublicProduct((await params).slug);
  return p ? { title: `${p.name} · Café & Cacao José Antonio`, description: p.description ?? undefined } : {};
}

export default function ProductPage({ params }: PageProps<"/tienda/[slug]">) {
  return (
    <div className="v1 min-h-dvh">
      <p className="bg-cafe px-4 py-1.5 text-center text-[0.85rem] text-crema/85">
        Prototipo para revisión · precios referenciales por confirmar
      </p>
      <V1Header />
      <main className="mx-auto max-w-[84rem] px-4 py-8 sm:px-8 sm:py-12">
        <Suspense fallback={<p className="py-10 text-cafe-3">Cargando…</p>}>
          <Detail params={params} />
        </Suspense>
      </main>
      <V1Footer />
    </div>
  );
}

async function Detail({ params }: { params: PageProps<"/tienda/[slug]">["params"] }) {
  const { slug } = await params;
  const p = await getPublicProduct(slug);
  if (!p) notFound();
  return (
    <>
      <nav aria-label="Ruta" className="text-[0.95rem] text-cafe-3">
        <Link href="/tienda" className="text-cafe-2">Tienda</Link> <span aria-hidden>›</span> {p.name}
      </nav>
      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="v1-card relative aspect-[4/5] overflow-hidden bg-crema-2">
          {p.image && <Image src={p.image} alt={p.name} fill priority sizes="(min-width: 768px) 45vw, 100vw" className="v1-grade object-cover" />}
        </div>
        <div>
          {p.code && <p className="v1-eyebrow">{p.code}</p>}
          <h1 className="mt-1 text-[2rem] font-extrabold leading-tight sm:text-[2.4rem]">{p.name}</h1>
          {p.description && <p className="mt-3 text-[1.1rem] leading-relaxed text-cafe-2">{p.description}</p>}
          {p.features && <p className="mt-3 text-[1rem] text-cafe-3">{p.features}</p>}
          {p.lot && (
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.98rem]">
              <dt className="font-bold">Lote</dt><dd>{p.lot.code}</dd>
              {p.lot.origin && (<><dt className="font-bold">Origen</dt><dd>{p.lot.origin}</dd></>)}
              {p.lot.variety && (<><dt className="font-bold">Variedad</dt><dd>{p.lot.variety}</dd></>)}
              {p.lot.score !== null && (<><dt className="font-bold">Puntaje del lote</dt><dd>{p.lot.score}</dd></>)}
            </dl>
          )}
          <ProductBuy id={p.id} name={p.name} image={p.image} presentations={p.presentations} options={p.options} path={`/tienda/${p.id}`} />
          <p className="mt-6 text-[0.95rem] text-cafe-3">
            Pago con Yape o transferencia, verificado manualmente. Envío a todo el Perú, coordinado por WhatsApp.
          </p>
        </div>
      </div>
    </>
  );
}
