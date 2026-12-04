import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleBody } from "@/components/v1/article-body";
import { V1Footer } from "@/components/v1/footer";
import { V1Header } from "@/components/v1/header";
import { ProductCard } from "@/components/v1/product-card";
import { categoryLabels } from "@/data/cultura";
import { getArticle } from "@/lib/articles";
import { listPublicCatalog } from "@/lib/catalog";

export async function generateMetadata({ params }: PageProps<"/cultura/[slug]">): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  return a ? { title: `${a.title} · Café & Cacao José Antonio`, description: a.summary } : {};
}

export default function ArticlePage({ params }: PageProps<"/cultura/[slug]">) {
  return (
    <div className="v1 min-h-dvh">
      <p className="bg-cafe px-4 py-1.5 text-center text-[0.85rem] text-crema/85">
        Prototipo para revisión · precios referenciales por confirmar
      </p>
      <V1Header />
      <main className="px-4 py-8 sm:px-8 sm:py-12">
        <Suspense fallback={<p className="py-10 text-cafe-3">Cargando…</p>}>
          <Article params={params} />
        </Suspense>
      </main>
      <V1Footer />
    </div>
  );
}

async function Article({ params }: { params: PageProps<"/cultura/[slug]">["params"] }) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  const related = a.relatedProducts.length ? (await listPublicCatalog()).filter((p) => a.relatedProducts.includes(p.id)) : [];
  const cat = categoryLabels[a.category].label;
  return (
    <>
      <article className="mx-auto max-w-[46rem]">
        <nav aria-label="Ruta" className="text-[0.95rem] text-cafe-3">
          <Link href="/cultura" className="text-cafe-2">Cultura</Link> <span aria-hidden>›</span>{" "}
          <Link href={`/cultura?categoria=${a.category}`} className="text-cafe-2">{cat}</Link>
        </nav>
        <h1 className="mt-4 text-[2.1rem] font-extrabold leading-tight sm:text-[2.6rem]">{a.title}</h1>
        <p className="mt-2 text-[1.2rem] text-cafe-3">{a.summary}</p>
        {a.cover && (
          <figure className="mt-6">
            <div className="v1-card relative aspect-[16/10] overflow-hidden">
              <Image src={a.cover} alt="" fill priority sizes="(min-width: 768px) 46rem, 100vw" className="v1-grade object-cover" />
            </div>
            {a.coverIsAi && <figcaption className="v1-caption mt-2">Imagen referencial generada con IA.</figcaption>}
          </figure>
        )}
        <div className="mt-8">
          <ArticleBody body={a.body} />
        </div>
        {a.sources.length > 0 && (
          <section aria-labelledby="fuentes" className="mt-10 border-t border-kraft pt-6">
            <h2 id="fuentes" className="text-[1.2rem] font-extrabold">Fuentes</h2>
            <ol className="mt-3 space-y-2 text-[0.95rem] text-cafe-3">
              {a.sources.map((s, i) => (
                <li key={i} className="grid grid-cols-[2rem_1fr]"><span>[{i + 1}]</span><span>{s}</span></li>
              ))}
            </ol>
          </section>
        )}
      </article>
      {related.length > 0 && (
        <section aria-labelledby="relacionados" className="mx-auto mt-14 max-w-[84rem]">
          <h2 id="relacionados" className="text-[1.7rem] font-extrabold">Para prepararlo</h2>
          <ul className="mt-5 grid grid-cols-1 gap-5 min-[30rem]:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} p={p} />)}
          </ul>
        </section>
      )}
    </>
  );
}
