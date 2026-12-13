import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { Article, ArticleCategory } from "@/db/schema";
import { slugify } from "@/lib/article-text";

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

// ── Panel ─────────────────────────────────────────────────────────────────
// Callers check the session (web-actions.ts and the panel pages).

export type ArticleInput = Pick<Article, "category" | "title" | "summary" | "body" | "coverIsAi" | "relatedProducts" | "sources" | "status" | "sortOrder">;

/** Every article, drafts included. */
export async function listAllArticles() {
  const db = await getDb();
  return db.select().from(articles).orderBy(asc(articles.category), asc(articles.sortOrder), asc(articles.title));
}

export async function getAnyArticle(id: string): Promise<Article | undefined> {
  const db = await getDb();
  const [a] = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
  return a;
}

/** The address comes from the title and never changes afterwards, so links keep working. */
export async function createArticle(data: ArticleInput): Promise<string> {
  const db = await getDb();
  const base = slugify(data.title) || "articulo";
  for (let n = 1; n < 100; n++) {
    const id = n === 1 ? base : `${base}-${n}`;
    const [row] = await db.insert(articles).values({ id, ...data }).onConflictDoNothing().returning({ id: articles.id });
    if (row) return row.id;
  }
  throw new Error("No se pudo crear la dirección del artículo.");
}

/** Publishing from the panel counts as the company's approval of the text. */
export async function updateArticle(id: string, data: ArticleInput) {
  const db = await getDb();
  await db
    .update(articles)
    .set({ ...data, ...(data.status === "publicado" ? { needsReview: false } : {}), updatedAt: new Date() })
    .where(eq(articles.id, id));
}

/** Sets or clears (null) the cover and returns the previous one. */
export async function setArticleCover(id: string, cover: string | null) {
  const old = (await getAnyArticle(id))?.cover ?? null;
  const db = await getDb();
  await db.update(articles).set({ cover, updatedAt: new Date() }).where(eq(articles.id, id));
  return old;
}

export async function deleteArticle(id: string) {
  const db = await getDb();
  const [row] = await db.delete(articles).where(eq(articles.id, id)).returning({ cover: articles.cover });
  return row?.cover ?? null;
}
