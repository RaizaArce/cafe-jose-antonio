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
  const tile = (on: boolean) =>
    `flex min-w-[5.5rem] flex-1 flex-col items-center gap-1.5 -mb-px border-b-2 px-3 py-3 text-[0.98rem] font-semibold no-underline ${on ? "border-cafe text-cafe" : "border-transparent text-cafe-2 hover:border-kraft hover:text-cafe"}`;
  const [featured, ...rest] = items;
  return (
    <>
      <nav aria-label="Temas" className="overflow-x-auto border-b border-kraft">
        <ul className="flex gap-1">
          <li className="flex flex-1">
            <Link href="/cultura" className={tile(!active)} aria-current={!active ? "page" : undefined}>
              <IconShop className="h-7 w-7 text-cafe" /> Todo
            </Link>
          </li>
          {cats.map(([id, c]) => {
            const Icon = icons[id];
            return (
              <li key={id} className="flex flex-1">
                <Link href={`/cultura?categoria=${id}`} className={tile(active === id)} aria-current={active === id ? "page" : undefined}>
                  <Icon className="h-7 w-7 text-cafe" /> {c.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {active && <p className="mt-6 text-[1.05rem] text-cafe-3">{categoryLabels[active].blurb}</p>}

      {featured && (
        <Link href={`/cultura/${featured.id}`} className="v1-card mt-8 grid overflow-hidden text-cafe no-underline md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="flex flex-col justify-center p-6 sm:p-9">
            <p className="text-[0.95rem] font-semibold text-cafe-3">{categoryLabels[featured.category].label}</p>
            <h2 className="v1-h2 mt-2">{featured.title}</h2>
            <p className="mt-3 max-w-[48ch] text-[1.08rem] text-cafe-2">{featured.summary}</p>
            <span className="mt-6 w-fit font-semibold text-cafe underline decoration-dorado-2 decoration-2 underline-offset-4">Leer más <span aria-hidden>→</span></span>
          </div>
          <div className="relative min-h-[14rem] bg-cafe">
            {featured.cover ? (
              <Image src={featured.cover} alt="" fill sizes="(min-width: 768px) 45vw, 100vw" className="v1-grade object-cover" />
            ) : (
              <span aria-hidden className="grid h-full min-h-[14rem] place-items-center font-brush text-[2.4rem] text-dorado">{categoryLabels[featured.category].label}</span>
            )}
          </div>
        </Link>
      )}

      {rest.length ? (
        <ul className="mt-8 grid grid-cols-1 gap-5 min-[30rem]:grid-cols-2 lg:grid-cols-3">
          {rest.map((a) => (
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
                  <h2 className="mt-1 text-[1.25rem] font-bold leading-snug tracking-tight">{a.title}</h2>
                  <p className="mt-1 text-cafe-3">{a.summary}</p>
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
