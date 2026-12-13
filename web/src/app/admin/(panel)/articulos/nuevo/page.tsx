import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { ArticleForm } from "../../web-forms";
import { formOptions } from "../options";

export default function NewArticlePage() {
  return (
    <>
      <Link href="/admin/articulos" className="inline-block py-2">
        ← Artículos
      </Link>
      <h1 className="mt-1 font-display text-[2.4rem] font-bold leading-none">Nuevo artículo</h1>
      <Suspense fallback={<p className="py-10 text-ink-soft">Cargando…</p>}>
        <NewArticle />
      </Suspense>
    </>
  );
}

async function NewArticle() {
  await requireAdmin();
  return (
    <section className="sheet mt-6 px-4 py-5 sm:px-6">
      <ArticleForm {...await formOptions()} />
    </section>
  );
}
