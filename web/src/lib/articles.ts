import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { ArticleCategory } from "@/db/schema";

const { articles } = schema;

// Public culture content: published only. Drafts (e.g. health claims waiting
// for the company's approval) never reach the site.
export async function listArticles(category?: ArticleCategory) {
  const db = await getDb();
  const where = category ? and(eq(articles.status, "publicado"), eq(articles.category, category)) : eq(articles.status, "publicado");
  return db.select().from(articles).where(where).orderBy(asc(articles.sortOrder));
}

export async function getArticle(id: string) {
  const db = await getDb();
  const [a] = await db
    .select()
    .from(articles)
    .where(and(eq(articles.id, id), eq(articles.status, "publicado")))
    .limit(1);
  return a;
}
