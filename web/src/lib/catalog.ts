import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { DeliveryMethod, Product, ShippingZone } from "@/db/schema";
import { defaultSettings } from "@/db/seed";
import { grindLabel } from "@/lib/order-labels";

// Products, shipping zones and shop settings, as the admin panel left them.
// The server prices every order from here; a price sent by a browser is
// never trusted.

const { products, shippingZones, settings } = schema;

export async function listProducts(): Promise<Product[]> {
  const db = await getDb();
  return db.select().from(products).orderBy(asc(products.sortOrder));
}

export async function getProduct(id: string): Promise<Product | undefined> {
  const db = await getDb();
  const [p] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return p;
}

/** Option label as printed ("Molido"); undefined when the product has no options, null when invalid. */
export function optionLabel(product: Product, option: string | undefined): string | undefined | null {
  if (!product.options?.length) return option ? null : undefined;
  const value = product.options.find((o) => o === option || grindLabel[o as keyof typeof grindLabel] === option);
  return value ? (grindLabel[value as keyof typeof grindLabel] ?? value) : null;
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
