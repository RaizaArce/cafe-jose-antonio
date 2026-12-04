import { PageShell } from "./page-shell";
import { ArticleBody } from "./article-body";

// Shared layout for legal texts. Drafts: the company must validate them before launch.
export function LegalPage({ title, body }: { title: string; body: string }) {
  return (
    <PageShell title={title} eyebrow="Legal" subtitle="Última actualización: 04/12/2026">
      <section className="v1-wrap pb-[clamp(4rem,3rem+5vw,8rem)] pt-12">
        <div className="mx-auto max-w-[42rem]">
        <p className="mb-10 border-l-2 border-dorado pl-4 text-[0.9375rem] text-cafe-3">
          Borrador para revisión de Agroindustrias José Antonio antes de publicar.
        </p>
        <ArticleBody body={body} />
        </div>
      </section>
    </PageShell>
  );
}
