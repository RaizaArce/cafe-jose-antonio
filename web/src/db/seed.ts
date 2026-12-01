import "server-only";

import { count } from "drizzle-orm";
import type { PgliteDatabase } from "drizzle-orm/pglite";
import { coffees, minitabletas, regalos } from "@/data/site";
import * as schema from "./schema";

// First-start data. Each table is filled only while it is empty, so changes
// made later in the admin panel are never overwritten.

const toCents = (soles: number) => Math.round(soles * 100);

// Referential prices for the prototype; the owner sets the real ones in /admin/envios.
const chiclayoZones: [string, number, string][] = [
  ["Chiclayo (cercado)", 600, "El mismo día o 24 h"],
  ["José Leonardo Ortiz", 700, "24 h hábiles"],
  ["La Victoria", 700, "24 h hábiles"],
  ["Pimentel", 1000, "24 h hábiles"],
  ["Lambayeque (ciudad)", 1200, "24 a 48 h hábiles"],
];

const provinciaZones: [string, number, string][] = [
  ["Lambayeque (otras provincias)", 1000, "1 a 2 días hábiles"],
  ["Piura", 1200, "2 a 3 días hábiles"],
  ["La Libertad", 1200, "2 a 3 días hábiles"],
  ["Cajamarca", 1400, "2 a 4 días hábiles"],
  ["Tumbes", 1400, "2 a 4 días hábiles"],
  ["Amazonas", 1600, "3 a 5 días hábiles"],
  ["Áncash", 1500, "3 a 5 días hábiles"],
  ["Lima Metropolitana", 1500, "2 a 3 días hábiles"],
  ["Callao", 1500, "2 a 3 días hábiles"],
  ["Lima provincias", 1700, "3 a 5 días hábiles"],
  ["Arequipa", 1800, "3 a 5 días hábiles"],
  ["Cusco", 1800, "3 a 5 días hábiles"],
  ["Otros departamentos", 2000, "4 a 7 días hábiles"],
];

export const defaultSettings = {
  free_shipping_from_cents: "15000",
};

export async function seedIfEmpty(db: PgliteDatabase<typeof schema>) {
  const { products, shippingZones, settings } = schema;

  const [{ n: productCount }] = await db.select({ n: count() }).from(products);
  if (productCount === 0) {
    let order = 0;
    await db.insert(products).values([
      ...coffees.map((c) => ({
        id: c.id,
        kind: "cafe" as const,
        name: `Café ${c.name} ${c.weight}`,
        priceCents: toCents(c.price),
        image: c.image,
        options: [...c.grinds],
        sortOrder: order++,
      })),
      ...minitabletas.flavors.map((f) => ({
        id: f.id,
        kind: "cacao" as const,
        name: `Minitableta 70 % ${f.flavor}`,
        priceCents: toCents(f.price),
        image: f.image,
        sortOrder: order++,
      })),
      ...regalos.map((g) => ({
        id: g.id,
        kind: "regalo" as const,
        name: g.name,
        priceCents: toCents(g.price),
        image: g.image,
        sortOrder: order++,
      })),
    ]);
  }

  const [{ n: zoneCount }] = await db.select({ n: count() }).from(shippingZones);
  if (zoneCount === 0) {
    await db.insert(shippingZones).values([
      ...chiclayoZones.map(([name, cents, eta], i) => ({ delivery: "chiclayo" as const, name, cents, eta, sortOrder: i })),
      ...provinciaZones.map(([name, cents, eta], i) => ({ delivery: "provincia" as const, name, cents, eta, sortOrder: i })),
    ]);
  }

  await db
    .insert(settings)
    .values(Object.entries(defaultSettings).map(([key, value]) => ({ key, value })))
    .onConflictDoNothing();
}
