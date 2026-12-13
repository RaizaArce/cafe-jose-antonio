import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { DeliveryMethod, Product, ProductCategory, ShippingZone } from "@/db/schema";
import { defaultSettings } from "@/db/seed";
import { mediaUrl } from "@/lib/media";
import { grindLabel } from "@/lib/order-labels";

// Products, shipping zones and shop settings, as the admin panel left them.
// The server prices every order from here; a price sent by a browser is
// never trusted.

const { products, productPresentations, productImages, lots, shippingZones, settings } = schema;

export async function listProducts(): Promise<Product[]> {
  const db = await getDb();
  return db.select().from(products).orderBy(asc(products.sortOrder));
}

export async function getProduct(id: string): Promise<Product | undefined> {
  const db = await getDb();
  const [p] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return p;
}

// ── Public catalogue (spec v1.0) ──────────────────────────────────────────
// The one source for the shop, the home page and, later, the assistant.
// Only published products; a price may be null ("por confirmar") and is never
// invented; lot data appears only once the company has validated that lot.

export type PublicPresentation = {
  id: string;
  label: string;
  priceCents: number | null;
  priceValidated: boolean;
  available: boolean;
};

export type PublicProduct = {
  id: string;
  code: string | null;
  name: string;
  category: ProductCategory | null;
  image: string | null;
  images: string[]; // all photos, main one first
  description: string | null;
  features: string | null;
  origin: string | null;
  options: string[];
  available: boolean; // at least one presentation can be bought
  presentations: PublicPresentation[];
  lot: { code: string; origin: string | null; variety: string | null; score: number | null } | null;
};

export async function listPublicCatalog(): Promise<PublicProduct[]> {
  const db = await getDb();
  const [rows, sizes, validLots, photos] = await Promise.all([
    db.select().from(products).where(eq(products.published, true)).orderBy(asc(products.sortOrder)),
    db.select().from(productPresentations).orderBy(asc(productPresentations.sortOrder)),
    db.select().from(lots).where(and(eq(lots.validated, true), eq(lots.active, true))),
    db.select().from(productImages).orderBy(asc(productImages.sortOrder)),
  ]);
  return rows.map((p) => {
    const presentations = sizes
      .filter((s) => s.productId === p.id)
      // Stock 0 = agotado; null = stock not tracked for this size.
      .map(({ id, label, priceCents, priceValidated, available, stock }) => ({ id, label, priceCents, priceValidated, available: available && (stock === null || stock > 0) }));
    const own = photos.filter((f) => f.productId === p.id).map((f) => mediaUrl(f.file));
    const lot = validLots.find((l) => l.productId === p.id);
    return {
      id: p.id,
      code: p.code,
      name: p.name,
      category: p.category,
      image: p.image,
      images: own.length ? own : p.image ? [p.image] : [],
      description: p.description,
      features: p.features,
      origin: p.origin ?? lot?.origin ?? null,
      options: p.options ?? [],
      available: presentations.some((s) => s.available),
      presentations,
      lot: lot ? { code: lot.code, origin: lot.origin, variety: lot.variety, score: lot.score } : null,
    };
  });
}

export async function getPublicProduct(id: string): Promise<PublicProduct | undefined> {
  return (await listPublicCatalog()).find((p) => p.id === id);
}

/** Option label as printed ("Molido"); undefined when the product has no options, null when invalid. */
export function optionLabel(product: Product, option: string | undefined): string | undefined | null {
  if (!product.options?.length) return option ? null : undefined;
  const value = product.options.find((o) => o === option || grindLabel[o as keyof typeof grindLabel] === option);
  return value ? (grindLabel[value as keyof typeof grindLabel] ?? value) : null;
}

/** Change one presentation's price (null = por confirmar), validation and stock. */
export async function updatePresentation(id: string, change: { priceCents: number | null; priceValidated: boolean; available: boolean }) {
  const db = await getDb();
  await db.update(productPresentations).set(change).where(eq(productPresentations.id, id));
}

export async function updateProduct(id: string, change: { priceCents: number; available: boolean }) {
  const db = await getDb();
  await db
    .update(products)
    .set({ ...change, updatedAt: new Date() })
    .where(eq(products.id, id));
}

// ── Shipping ──────────────────────────────────────────────────────────────

export async function listZones(opts: { activeOnly?: boolean } = {}): Promise<ShippingZone[]> {
  const db = await getDb();
  return db
    .select()
    .from(shippingZones)
    .where(opts.activeOnly ? eq(shippingZones.active, true) : undefined)
    .orderBy(asc(shippingZones.delivery), asc(shippingZones.sortOrder));
}

export async function getZone(id: string, delivery: DeliveryMethod) {
  const db = await getDb();
  const [z] = await db
    .select()
    .from(shippingZones)
    .where(and(eq(shippingZones.id, id), eq(shippingZones.delivery, delivery), eq(shippingZones.active, true)))
    .limit(1);
  return z;
}

export async function updateZone(id: string, change: { cents: number; eta: string; active: boolean }) {
  const db = await getDb();
  await db.update(shippingZones).set(change).where(eq(shippingZones.id, id));
}

export async function addZone(zone: { delivery: "chiclayo" | "provincia"; name: string; cents: number; eta: string }) {
  const db = await getDb();
  await db.insert(shippingZones).values({ ...zone, sortOrder: 999 });
}

// ── Settings ──────────────────────────────────────────────────────────────

type SettingKey = keyof typeof defaultSettings;

export async function getSetting(key: SettingKey): Promise<string> {
  const db = await getDb();
  const [row] = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  return row?.value ?? defaultSettings[key];
}

export async function setSetting(key: SettingKey, value: string) {
  const db = await getDb();
  await db.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value } });
}

/** Free shipping from this subtotal; 0 means never free. */
export async function freeShippingFromCents() {
  return Number(await getSetting("free_shipping_from_cents")) || 0;
}

/** Shipping for an order, honouring the free-shipping threshold. Pickup is always free. */
export function shippingFor(zone: ShippingZone | undefined, subtotalCents: number, freeFrom: number) {
  if (!zone) return 0;
  return freeFrom > 0 && subtotalCents >= freeFrom ? 0 : zone.cents;
}
