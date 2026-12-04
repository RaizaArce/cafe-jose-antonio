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
      <V1Header />
      <main className="v1-wrap pb-[clamp(4rem,3rem+5vw,8rem)] pt-8 sm:pt-10">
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
      <article>
        <div className="mx-auto max-w-[42rem]">
        <nav aria-label="Ruta" className="text-[0.875rem] text-cafe-3">
          <Link href="/cultura" className="inline-block py-1 text-cafe-3 no-underline hover:underline">Cultura</Link> <span aria-hidden>/</span>{" "}
          <Link href={`/cultura?categoria=${a.category}`} className="inline-block py-1 text-cafe-3 no-underline hover:underline">{cat}</Link>
        </nav>
        <p className="v1-eyebrow mt-10">{cat}</p>
        <h1 className="v1-h1 mt-3">{a.title}</h1>
        <p className="v1-lead mt-5">{a.summary}</p>
        </div>
        {a.cover && (
          <figure className="mx-auto mt-10 max-w-[60rem]">
            <div className="relative aspect-[3/2] overflow-hidden bg-crema-2">
              <Image src={a.cover} alt="" fill priority sizes="(min-width: 1024px) 60rem, 100vw" className="v1-grade object-cover" />
            </div>
            {a.coverIsAi && <figcaption className="v1-caption mt-2">Imagen referencial generada con IA.</figcaption>}
          </figure>
        )}
        <div className="mx-auto mt-12 max-w-[42rem]">
          <ArticleBody body={a.body} />
        {a.sources.length > 0 && (
          <section aria-labelledby="fuentes" className="mt-12 border-t border-kraft pt-6">
            <h2 id="fuentes" className="v1-eyebrow">Fuentes</h2>
            <ol className="mt-4 space-y-2 text-[0.875rem] text-cafe-3">
              {a.sources.map((s, i) => (
                <li key={i} className="grid grid-cols-[2rem_1fr]"><span>[{i + 1}]</span><span>{s}</span></li>
              ))}
            </ol>
          </section>
        )}
        </div>
      </article>
      {related.length > 0 && (
        <section aria-labelledby="relacionados" className="mt-24 border-t border-kraft pt-14">
          <h2 id="relacionados" className="v1-h2">Para prepararlo</h2>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
            {related.map((p) => <ProductCard key={p.id} p={p} />)}
          </ul>
        </section>
      )}
    </>
  );
}
