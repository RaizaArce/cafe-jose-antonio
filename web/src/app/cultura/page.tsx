import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { PageShell } from "@/components/v1/page-shell";
import { categoryLabels } from "@/data/cultura";
import type { ArticleCategory } from "@/db/schema";
import { listArticles } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Cultura del café y cacao · Café & Cacao José Antonio",
  description: "Métodos de preparación, recetas con café y cacao, y lo que dice la evidencia.",
};

const cats = Object.entries(categoryLabels) as [ArticleCategory, { label: string; blurb: string }][];

// Spec 4.4: five lines of content, filtered by ?categoria=.
export default function CulturaPage({ searchParams }: PageProps<"/cultura">) {
  return (
    <PageShell title="Cultura del café y cacao" subtitle="Aprende, descubre y disfruta." image="/img/real/v60.jpg">
      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-8 sm:py-14">
        <Suspense fallback={<p className="py-10 text-cafe-3">Cargando…</p>}>
          <List searchParams={searchParams} />
        </Suspense>
      </div>
    </PageShell>
  );
}

async function List({ searchParams }: { searchParams: PageProps<"/cultura">["searchParams"] }) {
  const { categoria } = await searchParams;
  const active = cats.find(([id]) => id === categoria)?.[0];
  const items = await listArticles(active);
  const chip = (on: boolean) =>
    `rounded-full border px-4 py-2 text-[0.98rem] font-medium no-underline ${on ? "border-cafe bg-cafe text-crema" : "border-kraft text-cafe hover:bg-crema-2"}`;
  return (
    <>
      <nav aria-label="Temas" className="flex flex-wrap gap-2">
        <Link href="/cultura" className={chip(!active)} aria-current={!active ? "page" : undefined}>Todo</Link>
        {cats.map(([id, c]) => (
          <Link key={id} href={`/cultura?categoria=${id}`} className={chip(active === id)} aria-current={active === id ? "page" : undefined}>
            {c.label}
          </Link>
        ))}
      </nav>
      {active && <p className="mt-4 text-[1.05rem] text-cafe-3">{categoryLabels[active].blurb}</p>}
      {items.length ? (
        <ul className="mt-8 grid grid-cols-1 gap-5 min-[30rem]:grid-cols-2 lg:grid-cols-3">
          {items.map((a) => (
            <li key={a.id} className="v1-card flex flex-col overflow-hidden">
              <Link href={`/cultura/${a.id}`} className="flex flex-1 flex-col text-cafe no-underline">
                <div className="relative aspect-[16/10] overflow-hidden bg-crema-2">
                  {a.cover ? (
                    <Image src={a.cover} alt="" fill sizes="(min-width: 1024px) 26rem, (min-width: 480px) 45vw, 100vw" className="v1-grade object-cover" />
                  ) : (
                    <span aria-hidden className="grid h-full place-items-center bg-cafe font-brush text-[2rem] text-dorado">
                      {categoryLabels[a.category].label}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="v1-eyebrow">{categoryLabels[a.category].label}</p>
                  <h2 className="mt-1 text-[1.25rem] font-extrabold leading-snug">{a.title}</h2>
                  <p className="mt-1 text-cafe-3">{a.summary}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-10 text-cafe-2">Muy pronto publicaremos artículos sobre este tema.</p>
      )}
    </>
  );
}
