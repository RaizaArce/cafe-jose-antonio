"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { deleteMedia, saveProductPhoto } from "@/lib/media";
import {
  addLot,
  addPhotos,
  addPresentation,
  createProduct,
  deleteLot,
  deletePresentation,
  deleteProduct,
  makeMainPhoto,
  moveStock,
  removePhoto,
  untrackStock,
  updateLot,
  updatePresentationInfo,
  updateProductInfo,
} from "@/lib/products-admin";

export type ActionState = { error?: string; saved?: boolean; message?: string };

const opt = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres.`)
    .transform((s) => s || null);

const soles = z
  .string()
  .trim()
  .transform((s) => s.replace(",", "."))
  .refine((s) => s === "" || (/^\d{1,5}(\.\d{1,2})?$/.test(s) && Number(s) > 0), "Precio no válido (ej. 25.50). Déjalo vacío si está por confirmar.")
  .transform((s) => (s === "" ? null : Math.round(Number(s) * 100)));

const wholeNumber = (label: string) =>
  z
    .string()
    .trim()
    .refine((s) => /^\d{1,6}$/.test(s), `${label}: escribe un número entero.`)
    .transform(Number);

const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "Revisa los datos.";
const checked = (form: FormData, name: string) => form.get(name) === "on";

// ── Product ─────────────────────────────────────────────────────────────

const productSchema = z.object({
  name: z.string().trim().min(2, "Escribe el nombre del producto.").max(80),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .refine((s) => s === "" || /^[A-Z0-9-]{2,20}$/.test(s), "Código: letras, números y guion, ej. CAF-015.")
    .transform((s) => s || null),
  category: z.enum(["cafe", "cacao", "chocolate", "otros"], { message: "Elige la categoría." }),
  description: opt(2000),
  features: opt(2000),
  origin: opt(120),
  sortOrder: z
    .string()
    .trim()
    .transform((s) => (s === "" ? 0 : Number(s)))
    .refine((n) => Number.isInteger(n) && n >= 0 && n <= 9999, "Orden: número entero."),
});

function readProduct(form: FormData) {
  const parsed = productSchema.safeParse({
    name: form.get("name") ?? "",
    code: form.get("code") ?? "",
    category: form.get("category") ?? "",
    description: form.get("description") ?? "",
    features: form.get("features") ?? "",
    origin: form.get("origin") ?? "",
    sortOrder: form.get("sortOrder") ?? "",
  });
  if (!parsed.success) return { error: firstError(parsed.error) } as const;
  const options = form.getAll("options").map(String).filter((o) => o === "grano" || o === "molido");
  return { data: { ...parsed.data, options, published: checked(form, "published") } } as const;
}

export async function newProduct(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const r = readProduct(form);
  if ("error" in r) return { error: r.error };
  const created = await createProduct(r.data);
  if (created.error) return { error: created.error };
  redirect(`/admin/productos/${created.id}?nuevo=1`);
}

export async function saveProductInfo(id: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const r = readProduct(form);
  if ("error" in r) return { error: r.error };
  const res = await updateProductInfo(id, r.data);
  if (res.error) return res;
  refresh();
  return { saved: true };
}

export async function removeProduct(id: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  if (String(form.get("confirm") ?? "").trim().toUpperCase() !== "BORRAR") return { error: "Escribe BORRAR para confirmar." };
  const res = await deleteProduct(id);
  if (res.error) return res;
  redirect("/admin/productos?borrado=1");
}

// ── Photos ──────────────────────────────────────────────────────────────

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif"];

export async function uploadPhotos(productId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const files = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return { error: "Elige al menos una foto." };
  if (files.length > 10) return { error: "Sube hasta 10 fotos a la vez." };
  const bad = files.find((f) => !PHOTO_TYPES.includes(f.type));
  if (bad) return { error: `«${bad.name}» no es una foto JPG, PNG o WebP.` };
  const saved: string[] = [];
  try {
    for (const f of files) saved.push(await saveProductPhoto(f));
  } catch (e) {
    await Promise.all(saved.map(deleteMedia));
    const msg = e instanceof Error && e.message.includes("8 MB") ? e.message : "No se pudo leer una de las fotos. Prueba con JPG o PNG.";
    return { error: msg };
  }
  await addPhotos(productId, saved);
  refresh();
  return { saved: true, message: saved.length === 1 ? "Foto subida" : `${saved.length} fotos subidas` };
}

export async function setMainPhoto(productId: string, photoId: string) {
  await requireAdmin();
  await makeMainPhoto(productId, photoId);
  refresh();
}

export async function deletePhoto(productId: string, photoId: string) {
  await requireAdmin();
  await removePhoto(productId, photoId);
  refresh();
}

// ── Presentations and stock ─────────────────────────────────────────────

const sizeSchema = z.object({
  label: z.string().trim().min(1, "Escribe la presentación, ej. 250 g.").max(40),
  price: soles,
  lowStockAt: wholeNumber("Aviso de stock bajo"),
  sortOrder: z
    .string()
    .trim()
    .transform((s) => (s === "" ? 0 : Number(s)))
    .refine((n) => Number.isInteger(n) && n >= 0 && n <= 999, "Orden: número entero."),
});

function readSize(form: FormData) {
  const parsed = sizeSchema.safeParse({
    label: form.get("label") ?? "",
    price: form.get("price") ?? "",
    lowStockAt: form.get("lowStockAt") || "3",
    sortOrder: form.get("sortOrder") ?? "",
  });
  if (!parsed.success) return { error: firstError(parsed.error) } as const;
  const priceValidated = checked(form, "validated");
  if (priceValidated && parsed.data.price === null) return { error: "No se puede validar un precio vacío." } as const;
  const { price, ...rest } = parsed.data;
  return { data: { ...rest, priceCents: price, priceValidated, available: checked(form, "available") } } as const;
}

export async function newPresentation(productId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const me = await requireAdmin();
  const r = readSize(form);
  if ("error" in r) return { error: r.error };
  const rawStock = String(form.get("stock") ?? "").trim();
  let stock: number | null = null;
  if (rawStock) {
    const s = wholeNumber("Stock").safeParse(rawStock);
    if (!s.success) return { error: firstError(s.error) };
    stock = s.data;
  }
  const res = await addPresentation(productId, { ...r.data, stock }, me.id);
  if (res.error) return res;
  refresh();
  return { saved: true, message: "Presentación añadida" };
}

export async function savePresentationInfo(id: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const r = readSize(form);
  if ("error" in r) return { error: r.error };
  const res = await updatePresentationInfo(id, r.data);
  if (res.error) return res;
  refresh();
  return { saved: true };
}

export async function removePresentation(id: string) {
  await requireAdmin();
  await deletePresentation(id);
  refresh();
}

export async function changeStock(presentationId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const me = await requireAdmin();
  const reason = z.enum(["entrada", "salida", "ajuste"]).safeParse(form.get("reason"));
  if (!reason.success) return { error: "Elige el tipo de movimiento." };
  const qty = wholeNumber("Cantidad").safeParse(form.get("qty") ?? "");
  if (!qty.success) return { error: firstError(qty.error) };
  if (reason.data !== "ajuste" && qty.data === 0) return { error: "La cantidad debe ser mayor que 0." };
  const note = String(form.get("note") ?? "").trim().slice(0, 200) || null;
  const res = await moveStock(presentationId, { reason: reason.data, qty: qty.data, note }, me.id);
  if (res.error) return res;
  refresh();
  return { saved: true, message: `Stock actual: ${res.stock}` };
}

export async function stopTrackingStock(presentationId: string) {
  await requireAdmin();
  await untrackStock(presentationId);
  refresh();
}

// ── Lots ────────────────────────────────────────────────────────────────

function readLot(form: FormData) {
  const parsed = z
    .object({
      code: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z0-9-]{2,30}$/, "Código de lote: letras, números y guion, ej. LOTE-001."),
      origin: opt(120),
      variety: opt(120),
      score: z
        .string()
        .trim()
        .refine((s) => s === "" || (/^\d{2,3}$/.test(s) && Number(s) <= 100), "Puntaje: número de 0 a 100, o vacío.")
        .transform((s) => (s === "" ? null : Number(s))),
    })
    .safeParse({ code: form.get("code") ?? "", origin: form.get("origin") ?? "", variety: form.get("variety") ?? "", score: form.get("score") ?? "" });
  if (!parsed.success) return { error: firstError(parsed.error) } as const;
  return { data: { ...parsed.data, validated: checked(form, "validated"), active: checked(form, "active") } } as const;
}

export async function newLot(productId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const r = readLot(form);
  if ("error" in r) return { error: r.error };
  const res = await addLot(productId, r.data);
  if (res.error) return res;
  refresh();
  return { saved: true, message: "Lote añadido" };
}

export async function saveLot(id: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const r = readLot(form);
  if ("error" in r) return { error: r.error };
  const res = await updateLot(id, r.data);
  if (res.error) return res;
  refresh();
  return { saved: true };
}

export async function removeLot(id: string) {
  await requireAdmin();
  await deleteLot(id);
  refresh();
}
