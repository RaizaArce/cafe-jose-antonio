import { PageShell } from "./page-shell";
import { ArticleBody } from "./article-body";

// Shared layout for legal texts. Drafts: the company must validate them before launch.
export function LegalPage({ title, body }: { title: string; body: string }) {
  return (
    <PageShell title={title} subtitle="Última actualización: 04/12/2026">
      <section className="mx-auto max-w-[46rem] px-4 py-12 sm:px-8">
        <p className="mb-8 rounded-md border border-dorado bg-crema-2 px-4 py-3 text-[0.95rem] text-cafe-2">
          Borrador para revisión de Agroindustrias José Antonio antes de publicar.
        </p>
        <ArticleBody body={body} />
      </section>
    </PageShell>
  );
}
