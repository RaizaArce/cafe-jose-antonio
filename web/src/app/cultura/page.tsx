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
    <PageShell title="Cultura del Café y Cacao" subtitle="Aprende, descubre y disfruta" image="/img/stock/taza-cafe-cultura.jpg" imagePosition="50% 62%">
      <div className="v1-wrap pb-[clamp(4rem,3rem+5vw,8rem)]">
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
    `flex min-w-[5.5rem] flex-col items-center gap-1.5 whitespace-nowrap rounded-2xl px-3 py-3 text-[0.875rem] no-underline transition-colors ${on ? "bg-dorado font-bold text-cafe" : "font-semibold text-cafe-2 hover:bg-crema-2 hover:text-cafe"}`;
  const [featured, ...rest] = items;
  const cover = (src: string | null, label: string, sizes: string) =>
    src ? (
      <Image src={src} alt="" fill sizes={sizes} className="v1-grade object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
    ) : (
      <span aria-hidden className="grid h-full place-items-center font-serif text-[1.75rem] italic text-cafe-3">{label}</span>
    );
  return (
    <>
      <nav aria-label="Temas" className="v1-scroll-x relative z-10 -mx-5 -mt-8 px-5 sm:mx-0 sm:px-0">
        <ul className="v1-card flex w-max min-w-full justify-between gap-1 rounded-2xl p-2 sm:gap-2">
          <li className="shrink-0">
            <Link href="/cultura" className={tile(!active)} aria-current={!active ? "page" : undefined}>
              <IconShop className="h-7 w-7" /> Todo
            </Link>
          </li>
          {cats.map(([id, c]) => {
            const Icon = icons[id];
            return (
              <li key={id} className="shrink-0">
                <Link href={`/cultura?categoria=${id}`} className={tile(active === id)} aria-current={active === id ? "page" : undefined}>
                  <Icon className="h-7 w-7" /> {c.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {active && <p className="v1-prose mt-6 text-cafe-3">{categoryLabels[active].blurb}</p>}

      {featured && (
        <Link href={`/cultura/${featured.id}`} className="v1-card group mt-10 grid items-center overflow-hidden text-cafe no-underline md:grid-cols-2">
          <div className="relative aspect-[3/2] overflow-hidden bg-crema-2 md:order-2 md:aspect-auto md:h-full md:min-h-[22rem]">
            {cover(featured.cover, categoryLabels[featured.category].label, "(min-width: 768px) 38rem, 100vw")}
          </div>
          <div className="min-w-0 p-6 sm:p-8 lg:p-12">
            <p className="v1-eyebrow">{categoryLabels[featured.category].label}</p>
            <h2 className="v1-h2 mt-3 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{featured.title}</h2>
            <p className="v1-prose mt-4 text-cafe-2">{featured.summary}</p>
            <span className="v1-btn v1-btn-cafe v1-btn-sm mt-7">Leer más <span aria-hidden className="arr">→</span></span>
          </div>
        </Link>
      )}

      {rest.length ? (
        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {rest.map((a) => (
            <li key={a.id} className="min-w-0">
              <Link href={`/cultura/${a.id}`} className="v1-card group flex h-full flex-col overflow-hidden text-cafe no-underline">
                <div className="relative aspect-[3/2] overflow-hidden bg-crema-2">
                  {cover(a.cover, categoryLabels[a.category].label, "(min-width: 1024px) 24rem, (min-width: 640px) 45vw, 100vw")}
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="v1-eyebrow">{categoryLabels[a.category].label}</p>
                <h2 className="v1-h3 mt-2 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{a.title}</h2>
                <p className="mt-2 line-clamp-3 text-[0.9375rem] text-cafe-3">{a.summary}</p>
                <span className="v1-link mt-auto pt-4">Leer más <span aria-hidden>→</span></span>
                </div>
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
