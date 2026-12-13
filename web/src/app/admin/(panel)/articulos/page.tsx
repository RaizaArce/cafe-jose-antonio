import Link from "next/link";
import { Suspense } from "react";
import { categoryLabels } from "@/data/cultura";
import type { ArticleCategory } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";
import { listAllArticles } from "@/lib/articles";

export default function ArticlesPage({ searchParams }: PageProps<"/admin/articulos">) {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando artículos…</p>}>
      <Articles searchParams={searchParams} />
    </Suspense>
  );
}

const topics = Object.keys(categoryLabels) as ArticleCategory[];

async function Articles({ searchParams }: { searchParams: PageProps<"/admin/articulos">["searchParams"] }) {
  await requireAdmin();
  const { borrado } = await searchParams;
  const all = await listAllArticles();
  const drafts = all.filter((a) => a.status === "borrador").length;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[2.4rem] font-bold leading-none">Artículos</h1>
          <p className="mt-2 text-ink-soft">
            Sección «Cultura» de la web · {all.length - drafts} publicados · {drafts} {drafts === 1 ? "borrador" : "borradores"}
          </p>
        </div>
        <Link href="/admin/articulos/nuevo" className="inline-flex min-h-11 items-center border-2 border-ink bg-ink px-4 font-display text-[0.85rem] font-medium uppercase tracking-[0.12em] text-paper no-underline hover:bg-roast">
          + Nuevo artículo
        </Link>
      </div>
      {borrado && (
        <p role="status" className="mt-4 border-l-4 border-ink bg-paper-deep px-3 py-2">
          Artículo borrado.
        </p>
      )}
      {topics.map((t) => {
        const rows = all.filter((a) => a.category === t);
        return (
          <section key={t} aria-labelledby={t} className="sheet mt-6 px-4 py-4 sm:px-6">
            <h2 id={t} className="font-display text-[1.4rem] font-bold">
              {categoryLabels[t].label} <span className="text-[1rem] font-normal text-ink-soft">({rows.length})</span>
            </h2>
            {rows.length ? (
              <ul className="mt-2 divide-y divide-ink/15">
                {rows.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-4">
                    <Link href={`/admin/articulos/${a.id}`} className="min-w-0 flex-1 py-3 [overflow-wrap:anywhere]">
                      {a.title}
                    </Link>
                    <span className={`text-[0.9rem] ${a.status === "publicado" ? "text-ink-soft" : "font-medium text-gourmet"}`}>{a.status === "publicado" ? "Publicado" : "Borrador"}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-ink-soft">Todavía no hay artículos de este tema.</p>
            )}
          </section>
        );
      })}
    </>
  );
}
