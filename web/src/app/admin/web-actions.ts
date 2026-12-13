"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { legalPages, type LegalId } from "@/data/legal";
import { requireAdmin } from "@/lib/admin-auth";
import { normalizeBody } from "@/lib/article-text";
import { createArticle, deleteArticle, getAnyArticle, setArticleCover, updateArticle, type ArticleInput } from "@/lib/articles";
import { deleteMedia, mediaUrl, saveProductPhoto } from "@/lib/media";
import { getHome, saveHomePhoto, saveHomeText, saveLegal, saveNotice } from "@/lib/site-content";

// Panel menu "Web": articles, home cover, notice and legal texts.

export type WebState = { error?: string; saved?: boolean };

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif"];
const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

/** Only photos uploaded from the panel are deleted, never the ones of the project. */
async function dropPhoto(url: string | null) {
  if (url?.startsWith("/media/")) await deleteMedia(url.slice("/media/".length));
}

/** Stores the photo of the form: its address, null when none was chosen, or an error. */
async function storePhoto(form: FormData, maxSide: number): Promise<{ url: string | null } | { error: string }> {
  const file = form.get("photo");
  if (!(file instanceof File) || !file.size) return { url: null };
  if (!PHOTO_TYPES.includes(file.type)) return { error: "La foto debe ser JPG, PNG o WebP." };
  try {
    return { url: mediaUrl(await saveProductPhoto(file, maxSide)) };
  } catch (e) {
    return { error: e instanceof Error && e.message.includes("8 MB") ? e.message : "No se pudo leer la foto. Prueba con JPG o PNG." };
  }
}

// ── Articles ────────────────────────────────────────────────────────────

const articleSchema = z.object({
  category: z.enum(["cafe", "cacao", "metodos", "recetas", "mitos"], { message: "Elige el tema." }),
  title: z.string().min(4, "Escribe el título.").max(90, "El título puede tener hasta 90 caracteres."),
  summary: z.string().min(10, "Escribe un resumen de una o dos frases.").max(220, "El resumen puede tener hasta 220 caracteres."),
  body: z.string().min(40, "Escribe el texto del artículo.").max(20_000, "El texto es demasiado largo."),
  status: z.enum(["borrador", "publicado"]),
  sortOrder: z.number().int().min(0).max(9999),
});

function readArticle(form: FormData): { data: ArticleInput } | { error: string } {
  const parsed = articleSchema.safeParse({
    category: text(form, "category"),
    title: text(form, "title"),
    summary: text(form, "summary").replace(/\s+/g, " "),
    body: normalizeBody(text(form, "body")),
    status: form.get("published") === "on" ? "publicado" : "borrador",
    sortOrder: Number(text(form, "sortOrder") || 0),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.path[0] === "sortOrder" ? "Orden: número entero." : (parsed.error.issues[0]?.message ?? "Revisa los datos.") };
  const sources = text(form, "sources").split(/\r?\n/).map((l) => l.trim().replace(/^\[\d+\]\s*/, "").slice(0, 500)).filter(Boolean).slice(0, 30);
  const relatedProducts = form.getAll("related").map(String).slice(0, 8);
  return { data: { ...parsed.data, sources, relatedProducts, coverIsAi: form.get("coverIsAi") === "on" } };
}

export async function newArticle(form: FormData): Promise<WebState> {
  await requireAdmin();
  const r = readArticle(form);
  if ("error" in r) return r;
  const photo = await storePhoto(form, 1600);
  if ("error" in photo) return photo;
  const id = await createArticle(r.data);
  if (photo.url) await setArticleCover(id, photo.url);
  redirect(`/admin/articulos/${id}?nuevo=1`);
}

export async function saveArticle(id: string, form: FormData): Promise<WebState> {
  await requireAdmin();
  if (!(await getAnyArticle(id))) return { error: "Este artículo ya no existe." };
  const r = readArticle(form);
  if ("error" in r) return r;
  const photo = await storePhoto(form, 1600);
  if ("error" in photo) return photo;
  await updateArticle(id, r.data);
  if (photo.url) await dropPhoto(await setArticleCover(id, photo.url));
  else if (form.get("removePhoto") === "on") await dropPhoto(await setArticleCover(id, null));
  refresh();
  return { saved: true };
}

export async function removeArticle(id: string) {
  await requireAdmin();
  await dropPhoto(await deleteArticle(id));
  redirect("/admin/articulos?borrado=1");
}

// ── Home cover and notice ───────────────────────────────────────────────

export async function saveHome(form: FormData): Promise<WebState> {
  await requireAdmin();
  const title = text(form, "title").replace(/\s+/g, " ");
  const phrase = text(form, "text").replace(/\s+/g, " ");
  if (title.length < 4 || title.length > 70) return { error: "El lema debe tener entre 4 y 70 caracteres." };
  if (phrase.length > 180) return { error: "La frase puede tener hasta 180 caracteres." };
  const photo = await storePhoto(form, 2400);
  if ("error" in photo) return photo;
  const before = await getHome();
  await saveHomeText(title, phrase);
  const reset = form.get("removePhoto") === "on";
  if (photo.url || reset) {
    await saveHomePhoto(photo.url ?? "");
    if (before.ownPhoto) await dropPhoto(before.photo);
  }
  refresh();
  return { saved: true };
}

export async function saveNoticeText(form: FormData): Promise<WebState> {
  await requireAdmin();
  const message = text(form, "text").replace(/\s+/g, " ");
  const on = form.get("on") === "on";
  const until = text(form, "until");
  if (on && message.length < 4) return { error: "Escribe el aviso que quieres mostrar." };
  if (message.length > 160) return { error: "El aviso puede tener hasta 160 caracteres." };
  if (until && !/^\d{4}-\d{2}-\d{2}$/.test(until)) return { error: "Revisa la fecha." };
  await saveNotice({ text: message, on, until });
  refresh();
  return { saved: true };
}

// ── Legal texts ─────────────────────────────────────────────────────────

export async function saveLegalText(id: LegalId, form: FormData): Promise<WebState> {
  await requireAdmin();
  if (!Object.hasOwn(legalPages, id)) return { error: "Página no válida." };
  const body = normalizeBody(text(form, "body"));
  if (body.length < 200) return { error: "El texto es demasiado corto para una página legal." };
  if (body.length > 30_000) return { error: "El texto es demasiado largo." };
  await saveLegal(id, body, form.get("approved") === "on");
  refresh();
  return { saved: true };
}
