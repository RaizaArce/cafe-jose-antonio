import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { getAnyArticle } from "@/lib/articles";
import { ArticleForm, DeleteArticle } from "../../web-forms";
import { formOptions } from "../options";

export default function EditArticlePage(props: PageProps<"/admin/articulos/[id]">) {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando artículo…</p>}>
      <Editor {...props} />
    </Suspense>
  );
}

async function Editor({ params, searchParams }: PageProps<"/admin/articulos/[id]">) {
  await requireAdmin();
  const [a, { nuevo }, options] = await Promise.all([params.then((p) => getAnyArticle(p.id)), searchParams, formOptions()]);
  if (!a) notFound();
  const published = a.status === "publicado";
  return (
    <>
      <Link href="/admin/articulos" className="inline-block py-2">
        ← Artículos
      </Link>
      <h1 className="mt-1 font-display text-[2rem] font-bold leading-tight [overflow-wrap:anywhere]">{a.title}</h1>
      <p className="mt-2 text-ink-soft">
        {published ? (
          <>
            Publicado ·{" "}
            <a href={`/cultura/${a.id}`} target="_blank" rel="noopener">
              Ver en la web
            </a>
          </>
        ) : (
          "Borrador: todavía no se ve en la web."
        )}
      </p>
      {nuevo && (
        <p role="status" className="mt-4 border-l-4 border-ink bg-paper-deep px-3 py-2">
          Artículo creado.
        </p>
      )}
      <section className="sheet mt-6 px-4 py-5 sm:px-6">
        <ArticleForm
          a={{
            id: a.id,
            category: a.category,
            title: a.title,
            summary: a.summary,
            body: a.body,
            cover: a.cover,
            coverIsAi: a.coverIsAi,
            relatedProducts: a.relatedProducts,
            sources: a.sources,
            published,
            needsReview: a.needsReview,
            sortOrder: a.sortOrder,
          }}
          {...options}
        />
      </section>
      <p className="mt-6">
        <DeleteArticle id={a.id} title={a.title} />
      </p>
    </>
  );
}
