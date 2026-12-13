import { Suspense } from "react";
import { legalPages, type LegalId } from "@/data/legal";
import { getShop } from "@/lib/shop";
import { getLegal } from "@/lib/site-content";
import { PageShell } from "./page-shell";
import { ArticleBody } from "./article-body";

// Shared layout for legal texts, edited in the panel (Web → Textos legales).
// The draft notice goes away when the company marks the text as approved.
export function LegalPage({ id }: { id: LegalId }) {
  return (
    <PageShell title={legalPages[id].title} eyebrow="Legal">
      <section className="v1-wrap pb-[clamp(4rem,3rem+5vw,8rem)] pt-12">
        <div className="mx-auto max-w-[42rem]">
          <Suspense fallback={<p className="min-h-[60dvh] text-cafe-3">Cargando…</p>}>
            <Body id={id} />
          </Suspense>
        </div>
      </section>
    </PageShell>
  );
}

async function Body({ id }: { id: LegalId }) {
  const [legal, shop] = await Promise.all([getLegal(id), getShop()]);
  const body = legal.body.replaceAll("{direccion}", shop.address).replaceAll("{whatsapp}", shop.phoneDisplay);
  return (
    <>
      <p className="mb-8 text-[0.9375rem] text-cafe-3">Última actualización: {legal.updated}</p>
      {!legal.approved && (
        <p className="mb-10 border-l-2 border-dorado pl-4 text-[0.9375rem] text-cafe-3">Borrador para revisión de Agroindustrias José Antonio.</p>
      )}
      <ArticleBody body={body} />
    </>
  );
}
