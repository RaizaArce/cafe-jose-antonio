import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/v1/page-shell";
import { TopicMenu } from "@/components/v1/topic-menu";
import { categoryLabels } from "@/data/cultura";
import type { ArticleCategory } from "@/db/schema";
import { listArticles } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Cultura del café y cacao · Café & Cacao José Antonio",
  description: "Métodos de preparación, recetas con café y cacao, y lo que dice la evidencia.",
};

const cats = Object.entries(categoryLabels) as [ArticleCategory, { label: string; blurb: string }][];

// Spec 4.4: five lines of content. The topic bar opens each line's list of
// articles; nothing else on the page, to keep it light.
export default function CulturaPage() {
  return (
    <PageShell compactFooter title="Cultura del Café y Cacao" subtitle="Aprende, descubre y disfruta" image="/img/stock/taza-cafe-cultura.jpg" imagePosition="50% 62%">
      <div className="v1-wrap pb-[clamp(4rem,3rem+5vw,8rem)]">
        <Suspense fallback={<p className="py-10 text-cafe-3">Cargando…</p>}>
          <Topics />
        </Suspense>
      </div>
    </PageShell>
  );
}

async function Topics() {
  const articles = await listArticles();
  const topics = cats.map(([id, { label, blurb }]) => ({
    id,
    label,
    blurb,
    items: articles.filter((a) => a.category === id).map(({ id, title, summary }) => ({ id, title, summary })),
  }));
  return <TopicMenu topics={topics} />;
}
