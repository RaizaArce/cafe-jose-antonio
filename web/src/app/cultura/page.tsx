import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { PageShell } from "@/components/v1/page-shell";
import { categoryLabels } from "@/data/cultura";
import type { ArticleCategory } from "@/db/schema";
import { listArticles } from "@/lib/articles";
import { IconBook, IconCacao, IconCup, IconDripper, IconQuestion, IconShop } from "@/components/v1/icons";

const icons: Record<ArticleCategory, typeof IconCup> = { cafe: IconCup, cacao: IconCacao, metodos: IconDripper, recetas: IconBook, mitos: IconQuestion };

export const metadata: Metadata = {
  title: "Cultura del café y cacao · Café & Cacao José Antonio",
  description: "Métodos de preparación, recetas con café y cacao, y lo que dice la evidencia.",
};

const cats = Object.entries(categoryLabels) as [ArticleCategory, { label: string; blurb: string }][];

// Spec 4.4: five lines of content, filtered by ?categoria=.
export default function CulturaPage({ searchParams }: PageProps<"/cultura">) {
  return (
    <PageShell title="Cultura del café y cacao" eyebrow="Artículos" subtitle="Aprende, descubre y disfruta: métodos, recetas y lo que dice la evidencia.">
      <div className="v1-wrap pb-[clamp(4rem,3rem+5vw,8rem)] pt-8">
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
  const tile = (on: boolean) =>
    `-mb-px flex min-h-12 items-center gap-2 whitespace-nowrap border-b-2 px-1 text-[0.9375rem] no-underline ${on ? "border-dorado font-semibold text-cafe" : "border-transparent font-medium text-cafe-3 hover:text-cafe"}`;
  const [featured, ...rest] = items;
  const cover = (src: string | null, label: string, sizes: string) =>
    src ? (
      <Image src={src} alt="" fill sizes={sizes} className="v1-grade object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
    ) : (
      <span aria-hidden className="grid h-full place-items-center font-serif text-[1.75rem] italic text-cafe-3">{label}</span>
    );
  return (
    <>
      <nav aria-label="Temas" className="v1-scroll-x -mx-5 border-b border-kraft px-5 sm:mx-0 sm:px-0">
        <ul className="flex gap-6 sm:gap-8">
          <li className="shrink-0">
            <Link href="/cultura" className={tile(!active)} aria-current={!active ? "page" : undefined}>
              <IconShop className="h-5 w-5 text-cafe-3" /> Todo
            </Link>
          </li>
          {cats.map(([id, c]) => {
            const Icon = icons[id];
            return (
              <li key={id} className="shrink-0">
                <Link href={`/cultura?categoria=${id}`} className={tile(active === id)} aria-current={active === id ? "page" : undefined}>
                  <Icon className="h-5 w-5 text-cafe-3" /> {c.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {active && <p className="v1-prose mt-6 text-cafe-3">{categoryLabels[active].blurb}</p>}

      {featured && (
        <Link href={`/cultura/${featured.id}`} className="group mt-12 grid items-center gap-8 text-cafe no-underline md:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[3/2] overflow-hidden bg-crema-2">
            {cover(featured.cover, categoryLabels[featured.category].label, "(min-width: 768px) 38rem, 100vw")}
          </div>
          <div className="min-w-0">
            <p className="v1-eyebrow">{categoryLabels[featured.category].label}</p>
            <h2 className="v1-h2 mt-3 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{featured.title}</h2>
            <p className="v1-prose mt-4 text-cafe-2">{featured.summary}</p>
            <span className="v1-link mt-6">Leer <span aria-hidden>→</span></span>
          </div>
        </Link>
      )}

      {rest.length ? (
        <ul className="mt-16 grid grid-cols-1 gap-x-8 gap-y-14 border-t border-kraft pt-14 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((a) => (
            <li key={a.id} className="min-w-0">
              <Link href={`/cultura/${a.id}`} className="group flex h-full flex-col text-cafe no-underline">
                <div className="relative aspect-[3/2] overflow-hidden bg-crema-2">
                  {cover(a.cover, categoryLabels[a.category].label, "(min-width: 1024px) 24rem, (min-width: 640px) 45vw, 100vw")}
                </div>
                <p className="v1-eyebrow mt-4">{categoryLabels[a.category].label}</p>
                <h2 className="v1-h3 mt-2 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{a.title}</h2>
                <p className="mt-2 line-clamp-3 text-[0.9375rem] text-cafe-3">{a.summary}</p>
                <span className="v1-link mt-auto pt-4">Leer <span aria-hidden>→</span></span>
              </Link>
            </li>
          ))}
        </ul>
      ) : featured ? null : (
        <p className="py-10 text-cafe-2">Muy pronto publicaremos artículos sobre este tema.</p>
      )}
    </>
  );
}
