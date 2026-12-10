import "server-only";

import { randomBytes } from "node:crypto";
import { and, asc, desc, eq, gte, ilike, inArray, lt, or, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { OrderStatus, PaymentMethod } from "@/db/schema";
import { newCode } from "@/lib/orders";
import { grindLabel } from "@/lib/order-labels";

// Sales registered by staff in the panel ("Nueva venta"): at the shop counter
// or from WhatsApp. They live in the same orders table as web orders. Stock
// leaves when an order is paid and comes back if a paid order is cancelled.

const { orders, orderItems, payments, orderEvents, productPresentations, products, stockMovements, staffUsers } = schema;

type Tx = Parameters<Parameters<Awaited<ReturnType<typeof getDb>>["transaction"]>[0]>[0];

export type Channel = "tienda" | "whatsapp" | "agente"; // agente = WhatsApp assistant (API)
export const PANEL_METHODS = ["efectivo", "yape", "plin", "pos", "transferencia"] as const satisfies readonly PaymentMethod[];
export type PanelMethod = (typeof PANEL_METHODS)[number];

export type SaleLine = { presentationId: string; option: string | null; qty: number };

export type NewSale = {
  channel: Channel;
  customerName: string | null;
  phone: string | null;
  notes: string | null;
  lines: SaleLine[];
  paid: boolean;
  method: PanelMethod | null;
  discountCents: number;
};

// ── What can be sold ────────────────────────────────────────────────────

export async function listSellable() {
  const db = await getDb();
  const rows = await db
    .select({
      presentationId: productPresentations.id,
      label: productPresentations.label,
      priceCents: productPresentations.priceCents,
      stock: productPresentations.stock,
      available: productPresentations.available,
      productId: products.id,
      name: products.name,
      code: products.code,
      image: products.image,
      options: products.options,
      published: products.published,
    })
    .from(productPresentations)
    .innerJoin(products, eq(products.id, productPresentations.productId))
    .orderBy(asc(products.sortOrder), asc(productPresentations.sortOrder));
  return rows;
}

// ── Stock ───────────────────────────────────────────────────────────────

/**
 * Takes (sign -1) or returns (+1) the order's units. Sizes without stock
 * control are skipped. Taking fails if any size is short: nothing changes.
 */
async function applyStock(tx: Tx, orderId: string, sign: 1 | -1, staffId: string | null, note: string) {
  const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  const need = new Map<string, number>();
  for (const it of items) if (it.presentationId) need.set(it.presentationId, (need.get(it.presentationId) ?? 0) + it.qty);
  if (!need.size) return { ok: true as const };
  const sizes = await tx
    .select({ id: productPresentations.id, stock: productPresentations.stock, label: productPresentations.label, name: products.name })
    .from(productPresentations)
    .innerJoin(products, eq(products.id, productPresentations.productId))
    .where(inArray(productPresentations.id, [...need.keys()]))
    .for("update", { of: productPresentations });
  if (sign < 0) {
    const short = sizes.find((s) => s.stock !== null && s.stock < (need.get(s.id) ?? 0));
    if (short) return { ok: false as const, error: `No hay stock suficiente de ${short.name} ${short.label}: quedan ${short.stock}.` };
  }
  for (const s of sizes) {
    if (s.stock === null) continue;
    const delta = sign * (need.get(s.id) ?? 0);
    const after = s.stock + delta;
    await tx.update(productPresentations).set({ stock: after }).where(eq(productPresentations.id, s.id));
    await tx.insert(stockMovements).values({ presentationId: s.id, delta, stockAfter: after, reason: sign < 0 ? "venta" : "anulacion", note, orderId, staffId });
  }
  await tx.update(orders).set({ stockApplied: sign < 0 }).where(eq(orders.id, orderId));
  return { ok: true as const };
}

class Abort extends Error {}

// ── Create ──────────────────────────────────────────────────────────────

export async function createSale(v: NewSale, staffId: string | null): Promise<{ code?: string; error?: string; totalCents?: number }> {
  if (!v.lines.length) return { error: "Añade al menos un producto." };
  const db = await getDb();
  const ids = [...new Set(v.lines.map((l) => l.presentationId))];
  const sizes = await db
    .select({ id: productPresentations.id, label: productPresentations.label, priceCents: productPresentations.priceCents, productId: products.id, name: products.name, options: products.options })
    .from(productPresentations)
    .innerJoin(products, eq(products.id, productPresentations.productId))
    .where(inArray(productPresentations.id, ids));
  const byId = new Map(sizes.map((s) => [s.id, s]));

  const lines: Omit<typeof orderItems.$inferInsert, "orderId">[] = [];
  for (const l of v.lines) {
    const s = byId.get(l.presentationId);
    if (!s) return { error: "Uno de los productos ya no existe. Recarga la página." };
    if (s.priceCents === null) return { error: `${s.name} ${s.label} no tiene precio. Un administrador debe ponerlo en Productos.` };
    const opts = s.options ?? [];
    if (opts.length && (!l.option || !opts.includes(l.option))) return { error: `Elige la molienda de ${s.name} ${s.label}.` };
    lines.push({
      productId: s.productId,
      name: s.name,
      presentationId: s.id,
      presentation: s.label,
      option: opts.length ? grindLabel[l.option as keyof typeof grindLabel] : null,
      unitPriceCents: s.priceCents,
      qty: l.qty,
    });
  }
  const subtotal = lines.reduce((n, l) => n + l.unitPriceCents * l.qty, 0);
  if (v.discountCents > subtotal) return { error: "El descuento no puede ser mayor que el total." };
  const total = subtotal - v.discountCents;

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = newCode();
    try {
      await db.transaction(async (tx) => {
        const now = new Date();
        const [order] = await tx
          .insert(orders)
          .values({
            code,
            accessToken: randomBytes(18).toString("base64url"),
            status: v.paid ? "pagado" : "pendiente_pago",
            source: v.channel,
            customerName: v.customerName || (v.channel === "tienda" ? "Cliente de tienda" : "Cliente de WhatsApp"),
            phone: v.phone || "—",
            delivery: "recojo",
            notes: v.notes,
            subtotalCents: subtotal,
            shippingCents: 0,
            discountCents: v.discountCents,
            totalCents: total,
            staffId,
            paidAt: v.paid ? now : null,
          })
          .returning();
        await tx.insert(orderItems).values(lines.map((l) => ({ ...l, orderId: order.id })));
        await tx.insert(orderEvents).values(
          v.channel === "agente"
            ? { orderId: order.id, actor: "agente", message: "Pedido registrado por el asistente de WhatsApp." }
            : { orderId: order.id, actor: "admin", message: `Venta registrada en el panel (${v.channel === "tienda" ? "tienda" : "WhatsApp"}).` },
        );
        if (v.paid && v.method) {
          await tx.insert(payments).values({ orderId: order.id, method: v.method, status: "aprobado", amountCents: total, reviewedAt: now });
          const r = await applyStock(tx, order.id, -1, staffId, `Venta ${code}`);
          if (!r.ok) throw new Abort(r.error);
        }
      });
      return { code, totalCents: total };
    } catch (err) {
      if (err instanceof Abort) return { error: err.message };
      if (String((err as { cause?: { code?: string } })?.cause?.code ?? (err as { code?: string }).code) === "23505") continue;
      throw err;
    }
  }
  return { error: "No se pudo generar el número de venta. Intenta otra vez." };
}

// ── Pay / cancel / deliver ──────────────────────────────────────────────

export async function paySale(code: string, method: PanelMethod, staffId: string): Promise<{ error?: string }> {
  const db = await getDb();
  try {
    return await db.transaction(async (tx) => {
      const [o] = await tx.select().from(orders).where(eq(orders.code, code)).for("update");
      if (!o) return { error: "Venta no encontrada." };
      if (o.status !== "pendiente_pago" && o.status !== "pago_en_revision") return { error: "Esta venta ya no está pendiente de pago." };
      const now = new Date();
      if (!o.stockApplied) {
        const r = await applyStock(tx, o.id, -1, staffId, `Venta ${o.code}`);
        if (!r.ok) throw new Abort(r.error);
      }
      await tx.insert(payments).values({ orderId: o.id, method, status: "aprobado", amountCents: o.totalCents, reviewedAt: now });
      await tx.update(orders).set({ status: "pagado", paidAt: now, updatedAt: now }).where(eq(orders.id, o.id));
      await tx.insert(orderEvents).values({ orderId: o.id, actor: "admin", message: `Pago registrado (${method}).` });
      return {};
    });
  } catch (err) {
    if (err instanceof Abort) return { error: err.message };
    throw err;
  }
}

/** Cancels any order; if it had taken stock, the units go back. */
export async function cancelSale(code: string, reason: string | null, staffId: string | null): Promise<{ error?: string }> {
  const db = await getDb();
  return db.transaction(async (tx) => {
    const [o] = await tx.select().from(orders).where(eq(orders.code, code)).for("update");
    if (!o) return { error: "Venta no encontrada." };
    if (o.status === "cancelado") return { error: "Ya estaba anulada." };
    if (o.status === "entregado") return { error: "Una venta entregada no se anula: registra una entrada de stock si devolvieron producto." };
    if (o.stockApplied) await applyStock(tx, o.id, 1, staffId, `Anulación ${o.code}`);
    await tx.update(orders).set({ status: "cancelado", updatedAt: new Date() }).where(eq(orders.id, o.id));
    await tx.insert(orderEvents).values({ orderId: o.id, actor: "admin", message: `Anulada${reason ? `: ${reason}` : "."}` });
    return {};
  });
}

export async function deliverSale(code: string): Promise<{ error?: string }> {
  const db = await getDb();
  const [o] = await db.select().from(orders).where(eq(orders.code, code));
  if (!o) return { error: "Venta no encontrada." };
  if (!["pagado", "preparando", "listo_recojo", "enviado"].includes(o.status)) return { error: "Solo se entrega una venta pagada." };
  await db.transaction(async (tx) => {
    await tx.update(orders).set({ status: "entregado", updatedAt: new Date() }).where(eq(orders.id, o.id));
    await tx.insert(orderEvents).values({ orderId: o.id, actor: "admin", message: "Entregado." });
  });
  return {};
}

/** Web orders paid by the gateway or a reviewed voucher also take stock. */
export async function takeStockForPaidOrder(tx: Tx, orderId: string) {
  const [o] = await tx.select().from(orders).where(eq(orders.id, orderId));
  if (!o || o.stockApplied || o.status === "cancelado") return;
  await applyStock(tx, o.id, -1, null, `Venta ${o.code}`); // if short, the payment still stands; staff sees it
}

/** A paid web order cancelled from the old order screen gives its units back. */
export async function returnStockForCancelledOrder(tx: Tx, orderId: string) {
  const [o] = await tx.select().from(orders).where(eq(orders.id, orderId));
  if (o?.stockApplied) await applyStock(tx, o.id, 1, null, `Anulación ${o.code}`);
}

// ── Lists ───────────────────────────────────────────────────────────────

export type SalesFilter = { from: Date; to: Date; channel?: string; status?: string; q?: string };

const STATUS_GROUPS: Record<string, OrderStatus[]> = {
  pendiente: ["pendiente_pago", "pago_en_revision"],
  pagado: ["pagado", "preparando", "enviado", "listo_recojo"],
  entregado: ["entregado"],
  anulado: ["cancelado"],
};

export async function listSales(f: SalesFilter) {
  const db = await getDb();
  const conds = [gte(orders.createdAt, f.from), lt(orders.createdAt, f.to)];
  if (f.channel) conds.push(eq(orders.source, f.channel as "web"));
  if (f.status && STATUS_GROUPS[f.status]) conds.push(inArray(orders.status, STATUS_GROUPS[f.status]));
  if (f.q) conds.push(or(ilike(orders.code, `%${f.q}%`), ilike(orders.customerName, `%${f.q}%`), ilike(orders.phone, `%${f.q}%`))!);
  return db
    .select({
      code: orders.code,
      createdAt: orders.createdAt,
      source: orders.source,
      status: orders.status,
      customerName: orders.customerName,
      totalCents: orders.totalCents,
      by: staffUsers.name,
      method: sql<PaymentMethod | null>`(select ${payments.method} from ${payments} where ${payments.orderId} = ${orders.id} and ${payments.status} = 'aprobado' limit 1)`,
    })
    .from(orders)
    .leftJoin(staffUsers, eq(staffUsers.id, orders.staffId))
    .where(and(...conds))
    .orderBy(desc(orders.createdAt))
    .limit(500);
}

export async function getSale(code: string) {
  const db = await getDb();
  const [o] = await db
    .select({ order: orders, by: staffUsers.name })
    .from(orders)
    .leftJoin(staffUsers, eq(staffUsers.id, orders.staffId))
    .where(eq(orders.code, code.toUpperCase()));
  if (!o) return null;
  const [items, pays, events] = await Promise.all([
    db
      .select({ item: orderItems, image: products.image })
      .from(orderItems)
      .leftJoin(products, eq(products.id, orderItems.productId))
      .where(eq(orderItems.orderId, o.order.id))
      .then((r) => r.map((x) => ({ ...x.item, image: x.image }))),
    db.select().from(payments).where(eq(payments.orderId, o.order.id)).orderBy(asc(payments.createdAt)),
    db.select().from(orderEvents).where(eq(orderEvents.orderId, o.order.id)).orderBy(asc(orderEvents.createdAt)),
  ]);
  return { ...o.order, by: o.by, items, payments: pays, events };
}

// ── Dashboard ───────────────────────────────────────────────────────────

const PAID_STATUSES: OrderStatus[] = ["pagado", "preparando", "enviado", "listo_recojo", "entregado"];

/** Paid totals per channel since `from`, plus pending sales and low stock. */
export async function dashboard(from: Date) {
  const db = await getDb();
  const [byChannel, pending, low] = await Promise.all([
    db
      .select({ source: orders.source, n: sql<number>`count(*)::int`, cents: sql<number>`coalesce(sum(${orders.totalCents}), 0)::int` })
      .from(orders)
      .where(and(gte(orders.paidAt, from), inArray(orders.status, PAID_STATUSES)))
      .groupBy(orders.source),
    db
      .select({ code: orders.code, customerName: orders.customerName, totalCents: orders.totalCents, createdAt: orders.createdAt, source: orders.source })
      .from(orders)
      .where(inArray(orders.status, ["pendiente_pago", "pago_en_revision"]))
      .orderBy(asc(orders.createdAt))
      .limit(20),
    db
      .select({ productId: products.id, name: products.name, image: products.image, label: productPresentations.label, stock: productPresentations.stock, lowStockAt: productPresentations.lowStockAt })
      .from(productPresentations)
      .innerJoin(products, eq(products.id, productPresentations.productId))
      .where(sql`${productPresentations.stock} is not null and ${productPresentations.stock} <= ${productPresentations.lowStockAt}`)
      .orderBy(asc(productPresentations.stock))
      .limit(50),
  ]);
  return { byChannel, pending, low };
}

/** All stock movements, newest first, for the stock history page. */
export async function stockHistory(f: { from: Date; to: Date; reason?: string; q?: string }) {
  const db = await getDb();
  const conds = [gte(stockMovements.createdAt, f.from), lt(stockMovements.createdAt, f.to)];
  if (f.reason) conds.push(eq(stockMovements.reason, f.reason as "entrada"));
  if (f.q) conds.push(ilike(products.name, `%${f.q}%`));
  return db
    .select({
      id: stockMovements.id,
      createdAt: stockMovements.createdAt,
      reason: stockMovements.reason,
      delta: stockMovements.delta,
      stockAfter: stockMovements.stockAfter,
      note: stockMovements.note,
      orderCode: orders.code,
      productId: products.id,
      name: products.name,
      image: products.image,
      label: productPresentations.label,
      by: staffUsers.name,
    })
    .from(stockMovements)
    .innerJoin(productPresentations, eq(productPresentations.id, stockMovements.presentationId))
    .innerJoin(products, eq(products.id, productPresentations.productId))
    .leftJoin(orders, eq(orders.id, stockMovements.orderId))
    .leftJoin(staffUsers, eq(staffUsers.id, stockMovements.staffId))
    .where(and(...conds))
    .orderBy(desc(stockMovements.createdAt))
    .limit(1000);
}
