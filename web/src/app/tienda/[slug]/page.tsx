import Link from "next/link";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { V1Footer } from "@/components/v1/footer";
import { V1Header } from "@/components/v1/header";
import { ProductBuy } from "@/components/v1/product-buy";
import { isCutout } from "@/components/v1/product-card";
import { getPublicProduct } from "@/lib/catalog";

export async function generateMetadata({ params }: PageProps<"/tienda/[slug]">): Promise<Metadata> {
  const p = await getPublicProduct((await params).slug);
  return p ? { title: `${p.name} · Café & Cacao José Antonio`, description: p.description ?? undefined } : {};
}

export default function ProductPage({ params }: PageProps<"/tienda/[slug]">) {
  return (
    <div className="v1 min-h-dvh">
      <V1Header />
      <main className="bg-crema-2/60"><div className="v1-wrap pb-[clamp(4rem,3rem+5vw,8rem)] pt-8 sm:pt-10">
        <Suspense fallback={<p className="py-10 text-cafe-3">Cargando…</p>}>
          <Detail params={params} />
        </Suspense>
      </div></main>
      <V1Footer compact />
    </div>
  );
}

async function Detail({ params }: { params: PageProps<"/tienda/[slug]">["params"] }) {
  const { slug } = await params;
  const p = await getPublicProduct(slug);
  if (!p) notFound();
  const categoryName = p.category ? ({ cafe: "Café", cacao: "Cacao", chocolate: "Chocolate", otros: "Otros" } as const)[p.category] : null;
  return (
    <>
      <nav aria-label="Ruta" className="text-[0.875rem] text-cafe-3">
        <Link href="/tienda" className="inline-block py-1 text-cafe-3 no-underline hover:underline">Tienda</Link> <span aria-hidden>/</span> <span aria-current="page">{p.name}</span>
      </nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <div className={`v1-card relative aspect-[4/5] overflow-hidden ${isCutout(p.image) ? "bg-[#fbf7f1]" : "bg-crema-2"}`}>
          {p.image ? (
            <Image
              src={p.image}
              alt={p.name}
              fill
              priority
              sizes="(min-width: 1024px) 44rem, 100vw"
              className={isCutout(p.image) ? "object-contain p-[10%] drop-shadow-[0_18px_20px_rgb(46_26_13/0.22)]" : "v1-grade object-cover"}
            />
          ) : (
            <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized className="object-contain p-[25%] opacity-15 grayscale" />
          )}
        </div>
        <div className="v1-card min-w-0 p-6 sm:p-8 lg:sticky lg:top-32 lg:self-start">
          <p className="v1-eyebrow">{[categoryName, p.code].filter(Boolean).join(" · ")}</p>
          <h1 className="mt-3 font-serif text-[clamp(1.875rem,1.5rem+1.6vw,2.75rem)] font-extrabold leading-[1.1] tracking-[-0.015em]">{p.name}</h1>
          <ProductBuy id={p.id} name={p.name} image={p.image} presentations={p.presentations} options={p.options} path={`/tienda/${p.id}`} />
          {p.description && <p className="v1-prose mt-10 border-t border-kraft pt-6 text-cafe-2">{p.description}</p>}
          {(p.features || p.lot) && (
            <div className="mt-6">
              <h2 className="v1-eyebrow">Características</h2>
              {p.features && <p className="mt-2 text-[0.9375rem] text-cafe-2">{p.features}</p>}
              {p.lot && (
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-[0.9375rem]">
                  <dt className="text-cafe-3">Lote</dt><dd>{p.lot.code}</dd>
                  {p.lot.origin && (<><dt className="text-cafe-3">Origen</dt><dd>{p.lot.origin}</dd></>)}
                  {p.lot.variety && (<><dt className="text-cafe-3">Variedad</dt><dd>{p.lot.variety}</dd></>)}
                  {p.lot.score !== null && (<><dt className="text-cafe-3">Puntaje del lote</dt><dd className="tnum">{p.lot.score}</dd></>)}
                </dl>
              )}
            </div>
          )}
          <p className="mt-6 text-[0.875rem] text-cafe-3">
            Pago con Yape o transferencia, verificado manualmente. Envío a todo el Perú, coordinado por WhatsApp.
          </p>
        </div>
      </div>
    </>
  );
}
