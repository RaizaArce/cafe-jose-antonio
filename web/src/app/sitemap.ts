import type { MetadataRoute } from "next";
import { listPublicCatalog } from "@/lib/catalog";
import { listArticles } from "@/lib/articles";
import { siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, articles] = await Promise.all([listPublicCatalog(), listArticles()]);
  const pages = ["", "/historia", "/tienda", "/cultura", "/asistente", "/contacto", "/terminos", "/privacidad"];
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p}`, changeFrequency: "weekly" as const, priority: p ? 0.8 : 1 })),
    ...products.map((p) => ({ url: `${siteUrl}/tienda/${p.id}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...articles.map((a) => ({ url: `${siteUrl}/cultura/${a.id}`, lastModified: a.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
