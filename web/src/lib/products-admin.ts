import "server-only";
import { productChecklist } from "./product-checklist";

import { and, asc, count, desc, eq, inArray, max, ne, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { ProductCategory } from "@/db/schema";
import { deleteMedia, mediaUrl } from "@/lib/media";

// Everything the panel does with products: create, edit, photos, sizes,
// stock and lots. The public shop reads the same tables through lib/catalog.

const { products, productPresentations, productImages, lots, stockMovements, orderItems } = schema;

export type StockReason = (typeof stockMovements.$inferSelect)["reason"];

const KIND: Record<ProductCategory, "cafe" | "cacao" | "regalo"> = {
  cafe: "cafe",
  cacao: "cacao",
  chocolate: "cacao",
  otros: "regalo",
};

export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

// ── List ────────────────────────────────────────────────────────────────

export async function listAdminProducts() {
  const db = await getDb();
  const [rows, sizes, photos] = await Promise.all([
    db.select().from(products).orderBy(asc(products.sortOrder), asc(products.name)),
    db.select().from(productPresentations).orderBy(asc(productPresentations.sortOrder)),
    db.select({ productId: productImages.productId }).from(productImages),
  ]);
  return rows.map((p) => {
    const own = sizes.filter((s) => s.productId === p.id);
    const tracked = own.filter((s) => s.stock !== null);
    const prices = own.map((s) => s.priceCents).filter((c): c is number => c !== null);
    return {
      ...p,
      sizes: own.length,
      stock: tracked.length ? tracked.reduce((n, s) => n + (s.stock ?? 0), 0) : null,
      low: own.some((s) => s.stock !== null && s.stock <= s.lowStockAt),
      fromCents: prices.length ? Math.min(...prices) : null,
      missing: productChecklist(p, own, photos.filter((f) => f.productId === p.id).length)
        .filter((c) => !c.done)
        .map((c) => c.label),
    };
  });
}

// ── One product ─────────────────────────────────────────────────────────

export async function getAdminProduct(id: string) {
  const db = await getDb();
  const [p] = await db.select().from(products).where(eq(products.id, id));
  if (!p) return null;
  const [sizes, photos, productLots, [{ sold }]] = await Promise.all([
    db.select().from(productPresentations).where(eq(productPresentations.productId, id)).orderBy(asc(productPresentations.sortOrder)),
    db.select().from(productImages).where(eq(productImages.productId, id)).orderBy(asc(productImages.sortOrder)),
    db.select().from(lots).where(eq(lots.productId, id)).orderBy(asc(lots.code)),
    db.select({ sold: count() }).from(orderItems).where(eq(orderItems.productId, id)),
  ]);
  return { product: p, sizes, photos: photos.map((f) => ({ ...f, url: mediaUrl(f.file) })), lots: productLots, hasOrders: sold > 0 };
}

export type ProductInput = {
  name: string;
  code: string | null;
  category: ProductCategory;
  description: string | null;
  features: string | null;
  origin: string | null;
  options: string[];
  published: boolean;
  sortOrder: number;
};

async function codeTaken(code: string | null, exceptId?: string) {
  if (!code) return false;
  const db = await getDb();
  const [row] = await db
    .select({ id: products.id })
    .from(products)
    .where(exceptId ? and(eq(products.code, code), ne(products.id, exceptId)) : eq(products.code, code));
  return !!row;
}

export async function createProduct(v: ProductInput): Promise<{ id?: string; error?: string }> {
  const db = await getDb();
  if (await codeTaken(v.code)) return { error: `El código ${v.code} ya lo usa otro producto.` };
  const slug = slugify(v.name);
  const base = !slug || slug === "nuevo" ? `producto-${slug}`.replace(/-$/, "") : slug; // "nuevo" is the panel route
  let id = base;
  for (let i = 2; (await db.select({ id: products.id }).from(products).where(eq(products.id, id))).length; i++) id = `${base}-${i}`;
  await db.insert(products).values({
    id,
    kind: KIND[v.category],
    priceCents: 0, // legacy v2 checkout price; the shop prices each presentation
    available: true,
    ...v,
  });
  return { id };
}

export async function updateProductInfo(id: string, v: ProductInput): Promise<{ error?: string }> {
  const db = await getDb();
  if (await codeTaken(v.code, id)) return { error: `El código ${v.code} ya lo usa otro producto.` };
  await db
    .update(products)
    .set({ ...v, kind: KIND[v.category], updatedAt: new Date() })
    .where(eq(products.id, id));
  return {};
}

/** Products with orders can only be hidden, so old orders keep their link. */
export async function deleteProduct(id: string): Promise<{ error?: string }> {
  const db = await getDb();
  const [{ n }] = await db.select({ n: count() }).from(orderItems).where(eq(orderItems.productId, id));
  if (n > 0) return { error: "Este producto tiene pedidos: no se puede borrar. Desmarca «Publicado» para ocultarlo." };
  const photos = await db.select({ file: productImages.file }).from(productImages).where(eq(productImages.productId, id));
  await db.delete(products).where(eq(products.id, id));
  await Promise.all(photos.map((p) => deleteMedia(p.file)));
  return {};
}

// ── Photos ──────────────────────────────────────────────────────────────

/** Keeps products.image (what the shop shows) equal to the first photo. */
async function syncMainImage(productId: string) {
  const db = await getDb();
  const [first] = await db
    .select({ file: productImages.file })
    .from(productImages)
    .where(eq(productImages.productId, productId))
    .orderBy(asc(productImages.sortOrder))
    .limit(1);
  if (first) await db.update(products).set({ image: mediaUrl(first.file), updatedAt: new Date() }).where(eq(products.id, productId));
}

export async function addPhotos(productId: string, files: string[]) {
  const db = await getDb();
  const [{ top }] = await db.select({ top: max(productImages.sortOrder) }).from(productImages).where(eq(productImages.productId, productId));
  const start = (top ?? -1) + 1;
  await db.insert(productImages).values(files.map((file, i) => ({ productId, file, sortOrder: start + i })));
  await syncMainImage(productId);
}

export async function makeMainPhoto(productId: string, photoId: string) {
  const db = await getDb();
  const [{ low }] = await db.select({ low: sql<number>`min(${productImages.sortOrder})` }).from(productImages).where(eq(productImages.productId, productId));
  await db
    .update(productImages)
    .set({ sortOrder: (low ?? 0) - 1 })
    .where(and(eq(productImages.id, photoId), eq(productImages.productId, productId)));
  await syncMainImage(productId);
}

/** Removes the photo. If it was the last one, the shop shows no photo. */
export async function removePhoto(productId: string, photoId: string) {
  const db = await getDb();
  const [row] = await db
    .delete(productImages)
    .where(and(eq(productImages.id, photoId), eq(productImages.productId, productId)))
    .returning();
  if (!row) return;
  await deleteMedia(row.file);
  const [{ left }] = await db.select({ left: count() }).from(productImages).where(eq(productImages.productId, productId));
  if (left === 0) await db.update(products).set({ image: null, updatedAt: new Date() }).where(eq(products.id, productId));
  else await syncMainImage(productId);
}

// ── Presentations and stock ─────────────────────────────────────────────

export type SizeInput = { label: string; priceCents: number | null; priceValidated: boolean; available: boolean; lowStockAt: number; sortOrder: number };

export async function addPresentation(productId: string, v: SizeInput & { stock: number | null }, staffId: string): Promise<{ error?: string }> {
  const db = await getDb();
  const [dup] = await db
    .select({ id: productPresentations.id })
    .from(productPresentations)
    .where(and(eq(productPresentations.productId, productId), eq(productPresentations.label, v.label)));
  if (dup) return { error: `Ya existe la presentación «${v.label}».` };
  const [row] = await db.insert(productPresentations).values({ productId, ...v }).returning();
  if (v.stock) {
    await db.insert(stockMovements).values({ presentationId: row.id, delta: v.stock, stockAfter: v.stock, reason: "entrada", note: "Stock inicial", staffId });
  }
  return {};
}

export async function updatePresentationInfo(id: string, v: SizeInput): Promise<{ error?: string }> {
  const db = await getDb();
  const [cur] = await db.select().from(productPresentations).where(eq(productPresentations.id, id));
  if (!cur) return { error: "La presentación ya no existe." };
  const [dup] = await db
    .select({ id: productPresentations.id })
    .from(productPresentations)
    .where(and(eq(productPresentations.productId, cur.productId), eq(productPresentations.label, v.label), ne(productPresentations.id, id)));
  if (dup) return { error: `Ya existe la presentación «${v.label}».` };
  await db.update(productPresentations).set(v).where(eq(productPresentations.id, id));
  return {};
}

export async function deletePresentation(id: string) {
  const db = await getDb();
  await db.delete(productPresentations).where(eq(productPresentations.id, id));
}

/**
 * Moves stock and records why. `entrada`/`salida` add or take `qty`; `ajuste`
 * sets the count to `qty` (after a physical count). Never goes below zero.
 */
export async function moveStock(
  presentationId: string,
  m: { reason: "entrada" | "salida" | "ajuste"; qty: number; note: string | null },
  staffId: string,
): Promise<{ error?: string; stock?: number }> {
  const db = await getDb();
  return db.transaction(async (tx) => {
    const [cur] = await tx.select().from(productPresentations).where(eq(productPresentations.id, presentationId)).for("update");
    if (!cur) return { error: "La presentación ya no existe." };
    const now = cur.stock ?? 0;
    const after = m.reason === "entrada" ? now + m.qty : m.reason === "salida" ? now - m.qty : m.qty;
    if (after < 0) return { error: `Solo hay ${now} en stock.` };
    await tx.update(productPresentations).set({ stock: after }).where(eq(productPresentations.id, presentationId));
    await tx.insert(stockMovements).values({ presentationId, delta: after - now, stockAfter: after, reason: m.reason, note: m.note, staffId });
    return { stock: after };
  });
}

/** Stops counting stock for a size: it sells while marked available. */
export async function untrackStock(presentationId: string) {
  const db = await getDb();
  await db.update(productPresentations).set({ stock: null }).where(eq(productPresentations.id, presentationId));
}

export async function recentMovements(presentationIds: string[], limit = 30) {
  if (!presentationIds.length) return [];
  const db = await getDb();
  return db
    .select({
      id: stockMovements.id,
      presentationId: stockMovements.presentationId,
      delta: stockMovements.delta,
      stockAfter: stockMovements.stockAfter,
      reason: stockMovements.reason,
      note: stockMovements.note,
      createdAt: stockMovements.createdAt,
      by: schema.staffUsers.name,
    })
    .from(stockMovements)
    .leftJoin(schema.staffUsers, eq(schema.staffUsers.id, stockMovements.staffId))
    .where(inArray(stockMovements.presentationId, presentationIds))
    .orderBy(desc(stockMovements.createdAt))
    .limit(limit);
}

// ── Lots ────────────────────────────────────────────────────────────────

export type LotInput = { code: string; origin: string | null; variety: string | null; score: number | null; validated: boolean; active: boolean };

async function lotCodeTaken(code: string, exceptId?: string) {
  const db = await getDb();
  const [row] = await db
    .select({ id: lots.id })
    .from(lots)
    .where(exceptId ? and(eq(lots.code, code), ne(lots.id, exceptId)) : eq(lots.code, code));
  return !!row;
}

export async function addLot(productId: string, v: LotInput): Promise<{ error?: string }> {
  if (await lotCodeTaken(v.code)) return { error: `El lote ${v.code} ya existe.` };
  const db = await getDb();
  await db.insert(lots).values({ productId, ...v });
  return {};
}

export async function updateLot(id: string, v: LotInput): Promise<{ error?: string }> {
  if (await lotCodeTaken(v.code, id)) return { error: `El lote ${v.code} ya existe.` };
  const db = await getDb();
  await db.update(lots).set(v).where(eq(lots.id, id));
  return {};
}

export async function deleteLot(id: string) {
  const db = await getDb();
  await db.delete(lots).where(eq(lots.id, id));
}
