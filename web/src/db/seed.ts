import "server-only";

import { count, eq, inArray, sql } from "drizzle-orm";
import type { PgliteDatabase } from "drizzle-orm/pglite";
import { catalogo, unpublishedIds } from "@/data/catalogo";
import { articulos } from "@/data/cultura";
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
  // Payment details the WhatsApp assistant gives customers (edited in the panel).
  pago_titular: "Café & Cacao José Antonio",
  pago_yape: "949 854 948",
  pago_plin: "",
  pago_cuentas: "", // bank accounts, one per line
  pago_instrucciones: "Envía la captura de tu pago por este chat. Confirmamos en horario de atención.",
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

  await syncCatalog(db);
  await completeFirstProducts(db);
  await syncCultura(db);
}

// Bump when src/data/catalogo.ts changes in a way existing databases need.
const CATALOG_VERSION = "4"; // 4: cleaned, colour-matched cutouts (-v2)

/**
 * Brings the official catalogue (spec v1.0) into the database once per
 * CATALOG_VERSION. Products, presentations and lots are only added, never
 * overwritten: from Phase 7 the admin panel owns names, photos and texts.
 */
async function syncCatalog(db: PgliteDatabase<typeof schema>) {
  const { products, productPresentations, lots, settings } = schema;
  const [current] = await db.select().from(settings).where(eq(settings.key, "catalog_version"));
  if (current?.value === CATALOG_VERSION) return;

  await db.transaction(async (tx) => {
    for (const [i, p] of catalogo.entries()) {
      const firstPrice = p.presentations.find((x) => x.price !== null)?.price ?? null;
      const facts = {
        code: p.code,
        name: p.name,
        category: p.category,
        image: p.image,
        description: p.description ?? null,
        features: p.features ?? null,
        published: true,
        sortOrder: i,
        updatedAt: new Date(),
      };
      await tx
        .insert(products)
        .values({
          id: p.id,
          kind: p.category === "cafe" ? "cafe" : "cacao", // legacy column, v2 checkout
          priceCents: firstPrice === null ? 0 : toCents(firstPrice),
          available: firstPrice !== null,
          options: p.options ?? null,
          ...facts,
        })
        .onConflictDoNothing({ target: products.id });

      await tx
        .insert(productPresentations)
        .values(
          p.presentations.map((x, j) => ({
            productId: p.id,
            label: x.label,
            priceCents: x.price === null ? null : toCents(x.price),
            sortOrder: j,
          })),
        )
        .onConflictDoNothing();

      if (p.lots?.length) {
        await tx
          .insert(lots)
          .values(p.lots.map((l) => ({ productId: p.id, code: l.code, origin: l.origin ?? null, score: l.score ?? null })))
          .onConflictDoNothing();
      }
    }

    await tx
      .update(products)
      .set({ published: false, sortOrder: sql`${products.sortOrder} + 1000` })
      .where(inArray(products.id, unpublishedIds));

    await tx
      .insert(settings)
      .values({ key: "catalog_version", value: CATALOG_VERSION })
      .onConflictDoUpdate({ target: settings.key, set: { value: CATALOG_VERSION } });
  });
}

/**
 * Runs once per database. The coffees and minitabletas of the prototype are
 * created before the official catalogue, which does not touch existing rows, so
 * they were left without code and category and with their old name. Fills only
 * what is empty or still has the prototype's value: edits made in the panel stay.
 */
async function completeFirstProducts(db: PgliteDatabase<typeof schema>) {
  const { products, settings } = schema;
  const KEY = "first_products_completed";
  const [done] = await db.select().from(settings).where(eq(settings.key, KEY));
  if (done) return;

  const first = [
    ...coffees.map((c) => ({ id: c.id, name: `Café ${c.name} ${c.weight}`, image: c.image })),
    ...minitabletas.flavors.map((f) => ({ id: f.id, name: `Minitableta 70 % ${f.flavor}`, image: f.image })),
  ];
  await db.transaction(async (tx) => {
    const rows = await tx.select().from(products);
    const codes = new Set(rows.map((r) => r.code));
    for (const [i, old] of first.entries()) {
      const row = rows.find((r) => r.id === old.id);
      const order = catalogo.findIndex((p) => p.id === old.id);
      const official = catalogo[order];
      if (!row || !official) continue;
      await tx
        .update(products)
        .set({
          code: row.code ?? (codes.has(official.code) ? null : official.code), // codes are unique
          category: row.category ?? official.category,
          name: row.name === old.name ? official.name : row.name,
          image: row.image === old.image ? official.image : row.image,
          sortOrder: row.sortOrder === i ? order : row.sortOrder,
        })
        .where(eq(products.id, old.id));
    }
    await tx.insert(settings).values({ key: KEY, value: "1" }).onConflictDoNothing();
  });
}

// Bump when src/data/cultura.ts changes. Inserts new articles only, so edits
// made later (and the company's approval of drafts) are never overwritten.
const CULTURA_VERSION = "1";

async function syncCultura(db: PgliteDatabase<typeof schema>) {
  const { settings, articles } = schema;
  const [current] = await db.select().from(settings).where(eq(settings.key, "cultura_version"));
  if (current?.value === CULTURA_VERSION) return;
  await db.transaction(async (tx) => {
    await tx
      .insert(articles)
      .values(
        articulos.map((a, i) => ({
          id: a.id,
          category: a.category,
          title: a.title,
          summary: a.summary,
          cover: a.cover ?? null,
          coverIsAi: a.coverIsAi ?? false,
          body: a.body,
          relatedProducts: a.relatedProducts ?? [],
          sources: a.sources ?? [],
          status: a.status,
          needsReview: a.needsReview ?? false,
          sortOrder: i,
        })),
      )
      .onConflictDoNothing();
    await tx
      .insert(settings)
      .values({ key: "cultura_version", value: CULTURA_VERSION })
      .onConflictDoUpdate({ target: settings.key, set: { value: CULTURA_VERSION } });
  });
}
