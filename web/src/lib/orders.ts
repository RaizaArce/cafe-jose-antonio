import "server-only";

import { randomBytes, timingSafeEqual } from "node:crypto";
import { and, count, desc, eq, gte, ilike, inArray, isNotNull, lt, ne, or, sum } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import type { Order, OrderEvent, OrderItem, OrderStatus, Payment, PaymentMethod } from "@/db/schema";
import { freeShippingFromCents, getProduct, getZone, optionLabel, shippingFor } from "@/lib/catalog";
import { nextStatuses, statusLabel } from "@/lib/order-labels";
import { returnStockForCancelledOrder, takeStockForPaidOrder } from "@/lib/sales";

// The order domain: every write to orders and payments goes through here, so
// the web checkout, the admin panel and the sales agent share the same rules.

const { orders, orderItems, payments, orderEvents } = schema;

type Actor = OrderEvent["actor"];

// ── Create ────────────────────────────────────────────────────────────────

export const newOrderSchema = z
  .object({
    customerName: z.string().trim().min(2, "Escribe tu nombre.").max(80),
    phone: z
      .string()
      .transform((s) => s.replace(/[\s-]/g, "").replace(/^\+?51/, ""))
      .pipe(z.string().regex(/^9\d{8}$/, "Escribe un celular peruano de 9 dígitos, por ejemplo 949 854 948.")),
    email: z
      .string()
      .trim()
      .max(120)
      .transform((s) => s || undefined)
      .pipe(z.email("Revisa tu correo.").optional()),
    delivery: z.enum(["recojo", "chiclayo", "provincia"]),
    zoneId: z.string().max(40).optional(), // district or department, from shipping_zones
    address: z.string().trim().max(200).optional(),
    reference: z.string().trim().max(200).optional(),
    notes: z.string().trim().max(400).optional(),
    items: z
      .array(
        z.object({
          productId: z.string().max(60),
          option: z.string().max(40).optional(),
          qty: z.number().int().min(1).max(99),
        }),
      )
      .min(1, "Tu pedido está vacío.")
      .max(40),
    docType: z.enum(["boleta", "factura"]).default("boleta"),
    docNumber: z
      .string()
      .transform((v) => v.replace(/\D/g, ""))
      .optional(),
    businessName: z.string().trim().max(120).optional(),
    consent: z.boolean().refine((v) => v, "Necesitamos tu autorización para usar tus datos en este pedido."),
    source: z.enum(["web", "agente"]).default("web"),
  })
  .superRefine((o, ctx) => {
    if (o.delivery !== "recojo" && !o.address) {
      ctx.addIssue({ code: "custom", path: ["address"], message: "Escribe la dirección de entrega." });
    }
    if (o.delivery !== "recojo" && !o.zoneId) {
      ctx.addIssue({
        code: "custom",
        path: ["zoneId"],
        message: o.delivery === "chiclayo" ? "Elige tu distrito." : "Elige tu departamento.",
      });
    }
    if (o.docType === "factura") {
      if (!/^(10|20)\d{9}$/.test(o.docNumber ?? "")) {
        ctx.addIssue({ code: "custom", path: ["docNumber"], message: "El RUC tiene 11 dígitos y empieza con 10 o 20." });
      }
      if (!o.businessName) {
        ctx.addIssue({ code: "custom", path: ["businessName"], message: "Escribe la razón social." });
      }
    } else if (o.docNumber && !/^\d{8}$/.test(o.docNumber)) {
      ctx.addIssue({ code: "custom", path: ["docNumber"], message: "El DNI tiene 8 dígitos." });
    }
  });

export type NewOrder = z.input<typeof newOrderSchema>;

export function newCode() {
  // 5 characters without look-alikes (0/O, 1/I): easy to read out on the phone.
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = randomBytes(5);
  return "JA-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export async function createOrder(input: NewOrder) {
  const parsed = newOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, errors: z.flattenError(parsed.error).fieldErrors };
  }
  const o = parsed.data;

  // Re-price from the catalogue; merge repeated lines.
  const lines = new Map<string, { productId: string; name: string; option?: string; unitPriceCents: number; qty: number }>();
  for (const it of o.items) {
    const product = await getProduct(it.productId);
    const option = product && optionLabel(product, it.option);
    if (!product || option === null) {
      return { ok: false as const, errors: { items: ["Un producto de tu pedido ya no existe. Quítalo de tu pedido."] } };
    }
    if (!product.available) {
      return { ok: false as const, errors: { items: [`${product.name} está agotado por ahora. Quítalo de tu pedido.`] } };
    }
    const key = `${product.id}:${option ?? ""}`;
    const prev = lines.get(key);
    lines.set(key, {
      productId: product.id,
      name: product.name,
      option: option ?? undefined,
      unitPriceCents: product.priceCents,
      qty: Math.min(99, (prev?.qty ?? 0) + it.qty),
    });
  }

  const subtotalCents = [...lines.values()].reduce((n, l) => n + l.unitPriceCents * l.qty, 0);
  const zone = o.delivery === "recojo" || !o.zoneId ? undefined : await getZone(o.zoneId, o.delivery);
  if (o.delivery !== "recojo" && !zone) {
    return { ok: false as const, errors: { zoneId: ["Elige un destino de la lista."] } };
  }
  const shippingCents = shippingFor(zone, subtotalCents, await freeShippingFromCents());
  const accessToken = randomBytes(18).toString("base64url");
  const db = await getDb();

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = newCode();
    try {
      await db.transaction(async (tx) => {
        const [order] = await tx
          .insert(orders)
          .values({
            code,
            accessToken,
            source: o.source,
            customerName: o.customerName,
            phone: o.phone,
            email: o.email,
            delivery: o.delivery,
            address: o.delivery === "recojo" ? null : o.address,
            city: zone?.name ?? null,
            reference: o.delivery === "recojo" ? null : o.reference,
            notes: o.notes || null,
            docType: o.docType,
            docNumber: o.docNumber || null,
            businessName: o.docType === "factura" ? o.businessName : null,
            subtotalCents,
            shippingCents,
            totalCents: subtotalCents + shippingCents,
          })
          .returning({ id: orders.id });
        await tx.insert(orderItems).values([...lines.values()].map((l) => ({ ...l, orderId: order.id })));
        await tx.insert(orderEvents).values({
          orderId: order.id,
          actor: o.source === "agente" ? "agente" : "cliente",
          message: "Pedido registrado.",
        });
      });
      return { ok: true as const, code, accessToken };
    } catch (err) {
      // Unique violation on the code: try another one.
      if (String((err as { cause?: { code?: string } })?.cause?.code ?? (err as { code?: string }).code) === "23505") continue;
      throw err;
    }
  }
  throw new Error("No se pudo generar un número de pedido.");
}

// ── Read ──────────────────────────────────────────────────────────────────

export type OrderDetail = Order & { items: OrderItem[]; payments: Payment[]; events: OrderEvent[] };

async function loadDetail(order: Order): Promise<OrderDetail> {
  const db = await getDb();
  const [items, pays, events] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
    db.select().from(payments).where(eq(payments.orderId, order.id)).orderBy(desc(payments.createdAt)),
    db.select().from(orderEvents).where(eq(orderEvents.orderId, order.id)).orderBy(desc(orderEvents.createdAt)),
  ]);
  return { ...order, items, payments: pays, events };
}

function sameToken(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** The customer's view: needs the order code and its private token. */
export async function getOrderForCustomer(code: string, token: string): Promise<OrderDetail | null> {
  const db = await getDb();
  const [order] = await db.select().from(orders).where(eq(orders.code, code.toUpperCase())).limit(1);
  if (!order || !token || !sameToken(order.accessToken, token)) return null;
  return loadDetail(order);
}

/** Staff view. Callers must check the admin session first. */
export async function getOrderByCode(code: string): Promise<OrderDetail | null> {
  const db = await getDb();
  const [order] = await db.select().from(orders).where(eq(orders.code, code.toUpperCase())).limit(1);
  return order ? loadDetail(order) : null;
}

export const adminViews = {
  revisar: { label: "Pagos por revisar", statuses: ["pago_en_revision"] },
  despachar: { label: "Por despachar", statuses: ["pagado", "preparando"] },
  camino: { label: "En camino o por recoger", statuses: ["enviado", "listo_recojo"] },
  pendientes: { label: "Esperando pago", statuses: ["pendiente_pago"] },
  cerrados: { label: "Cerrados", statuses: ["entregado", "cancelado"] },
} satisfies Record<string, { label: string; statuses: OrderStatus[] }>;

export type AdminView = keyof typeof adminViews;

export async function listOrders(view: AdminView) {
  const db = await getDb();
  return db
    .select()
    .from(orders)
    .where(inArray(orders.status, adminViews[view].statuses))
    .orderBy(view === "cerrados" ? desc(orders.updatedAt) : orders.createdAt)
    .limit(200);
}

export async function countByStatus(): Promise<Partial<Record<OrderStatus, number>>> {
  const db = await getDb();
  const rows = await db.select({ status: orders.status, n: count() }).from(orders).groupBy(orders.status);
  return Object.fromEntries(rows.map((r) => [r.status, r.n]));
}

// ── Payments ──────────────────────────────────────────────────────────────

type Result = { ok: true } | { ok: false; error: string };

/** Customer uploaded a Yape/Plin voucher: the order waits for staff review. */
export async function submitWalletPayment(
  order: Order,
  method: Extract<PaymentMethod, "yape" | "plin">,
  voucherFile: string,
  operationNumber: string | undefined,
): Promise<Result> {
  if (order.status !== "pendiente_pago") return { ok: false, error: "Este pedido ya no está esperando un pago." };
  const db = await getDb();
  await db.transaction(async (tx) => {
    await tx.insert(payments).values({
      orderId: order.id,
      method,
      status: "en_revision",
      amountCents: order.totalCents,
      voucherFile,
      operationNumber: operationNumber || null,
    });
    await tx
      .update(orders)
      .set({ status: "pago_en_revision", updatedAt: new Date() })
      .where(eq(orders.id, order.id));
    await tx.insert(orderEvents).values({
      orderId: order.id,
      actor: "cliente",
      message: `Envió comprobante de ${method === "yape" ? "Yape" : "Plin"}${operationNumber ? ` (operación ${operationNumber})` : ""}.`,
    });
  });
  return { ok: true };
}

/** Starts a card payment with the gateway. Returns the payment id. */
export async function startCardPayment(order: Order): Promise<{ ok: true; paymentId: string } | { ok: false; error: string }> {
  if (order.status !== "pendiente_pago") return { ok: false, error: "Este pedido ya no está esperando un pago." };
  const db = await getDb();
  const [p] = await db
    .insert(payments)
    .values({ orderId: order.id, method: "tarjeta", status: "iniciado", amountCents: order.totalCents })
    .returning({ id: payments.id });
  return { ok: true, paymentId: p.id };
}

export async function getPaymentWithOrder(paymentId: string) {
  if (!z.uuid().safeParse(paymentId).success) return null;
  const db = await getDb();
  const [row] = await db
    .select({ payment: payments, order: orders })
    .from(payments)
    .innerJoin(orders, eq(payments.orderId, orders.id))
    .where(eq(payments.id, paymentId))
    .limit(1);
  return row ?? null;
}

async function markPaid(paymentId: string, actor: Actor, message: string, providerRef?: string) {
  const db = await getDb();
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select({ payment: payments, order: orders })
      .from(payments)
      .innerJoin(orders, eq(payments.orderId, orders.id))
      .where(eq(payments.id, paymentId))
      .limit(1);
    if (!row) return false;
    if (row.payment.status === "aprobado") return true; // idempotent: gateways retry webhooks
    if (!["pendiente_pago", "pago_en_revision"].includes(row.order.status)) return false;
    const now = new Date();
    await tx
      .update(payments)
      .set({ status: "aprobado", reviewedAt: now, providerRef: providerRef ?? row.payment.providerRef })
      .where(eq(payments.id, paymentId));
    await tx.update(orders).set({ status: "pagado", paidAt: now, updatedAt: now }).where(eq(orders.id, row.order.id));
    await tx.insert(orderEvents).values({ orderId: row.order.id, actor, message });
    await takeStockForPaidOrder(tx, row.order.id);
    return true;
  });
}

async function markRejected(paymentId: string, actor: Actor, message: string, note?: string, providerRef?: string) {
  const db = await getDb();
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select({ payment: payments, order: orders })
      .from(payments)
      .innerJoin(orders, eq(payments.orderId, orders.id))
      .where(eq(payments.id, paymentId))
      .limit(1);
    if (!row || row.payment.status === "aprobado" || row.payment.status === "rechazado") return false;
    const now = new Date();
    await tx
      .update(payments)
      .set({ status: "rechazado", reviewedAt: now, reviewNote: note || null, providerRef: providerRef ?? null })
      .where(eq(payments.id, paymentId));
    if (row.order.status === "pago_en_revision") {
      await tx.update(orders).set({ status: "pendiente_pago", updatedAt: now }).where(eq(orders.id, row.order.id));
    }
    await tx.insert(orderEvents).values({ orderId: row.order.id, actor, message });
    return true;
  });
}

/** Gateway webhook: the only way a card payment becomes paid. */
export async function applyGatewayEvent(e: { paymentId: string; status: "aprobado" | "rechazado"; providerRef: string }) {
  const row = await getPaymentWithOrder(e.paymentId);
  if (!row || row.payment.method !== "tarjeta") return false;
  return e.status === "aprobado"
    ? markPaid(e.paymentId, "sistema", `Pago con tarjeta aprobado por la pasarela (${e.providerRef}).`, e.providerRef)
    : markRejected(e.paymentId, "sistema", "La pasarela rechazó el pago con tarjeta.", undefined, e.providerRef);
}

/** Staff decision on a Yape/Plin voucher. */
export async function reviewWalletPayment(paymentId: string, approve: boolean, note?: string): Promise<Result> {
  const row = await getPaymentWithOrder(paymentId);
  if (!row || row.payment.status !== "en_revision") return { ok: false, error: "Este pago ya fue revisado." };
  const done = approve
    ? await markPaid(paymentId, "admin", "Pago confirmado por la tienda.")
    : await markRejected(paymentId, "admin", `Comprobante rechazado${note ? `: ${note}` : "."}`, note);
  return done ? { ok: true } : { ok: false, error: "No se pudo actualizar el pago." };
}

// ── Fulfilment ────────────────────────────────────────────────────────────

export async function moveOrder(
  code: string,
  to: OrderStatus,
  extra: { carrier?: string; trackingCode?: string; note?: string } = {},
): Promise<Result> {
  const db = await getDb();
  const [order] = await db.select().from(orders).where(eq(orders.code, code)).limit(1);
  if (!order) return { ok: false, error: "Pedido no encontrado." };
  if (!nextStatuses(order.status, order.delivery).includes(to)) {
    return { ok: false, error: `No se puede pasar de “${statusLabel[order.status]}” a “${statusLabel[to]}”.` };
  }
  if (to === "enviado" && order.delivery === "provincia" && !extra.trackingCode) {
    return { ok: false, error: "Escribe el número de guía o de orden de la agencia." };
  }
  await db.transaction(async (tx) => {
    await tx
      .update(orders)
      .set({
        status: to,
        updatedAt: new Date(),
        ...(to === "enviado" ? { carrier: extra.carrier || null, trackingCode: extra.trackingCode || null } : {}),
      })
      .where(and(eq(orders.id, order.id), eq(orders.status, order.status)));
    if (to === "cancelado") await returnStockForCancelledOrder(tx, order.id);
    const detail =
      to === "enviado" && extra.trackingCode
        ? ` ${extra.carrier ? `${extra.carrier}, ` : ""}guía ${extra.trackingCode}.`
        : extra.note
          ? ` ${extra.note}`
          : "";
    await tx.insert(orderEvents).values({ orderId: order.id, actor: "admin", message: `${statusLabel[to]}.${detail}` });
  });
  return { ok: true };
}

// ── Housekeeping ──────────────────────────────────────────────────────────

export const UNPAID_EXPIRY_HOURS = 48;

/**
 * Cancels orders nobody paid within 48 h. Runs lazily whenever the panel or an
 * order page is opened, so it needs no scheduler on the free tier.
 * Orders with a voucher under review are never touched.
 */
export async function expireUnpaid() {
  const db = await getDb();
  const cutoff = new Date(Date.now() - UNPAID_EXPIRY_HOURS * 3600 * 1000);
  await db.transaction(async (tx) => {
    const stale = await tx
      .update(orders)
      .set({ status: "cancelado", updatedAt: new Date() })
      .where(and(eq(orders.status, "pendiente_pago"), lt(orders.createdAt, cutoff)))
      .returning({ id: orders.id });
    if (stale.length) {
      await tx.insert(orderEvents).values(
        stale.map((o) => ({
          orderId: o.id,
          actor: "sistema" as const,
          message: `Cancelado automáticamente: sin pago en ${UNPAID_EXPIRY_HOURS} horas.`,
        })),
      );
    }
  });
}

// ── Lookup and search ─────────────────────────────────────────────────────

/** "Consulta tu pedido": code plus the phone used at checkout. Returns the private link. */
export async function lookupOrder(code: string, phone: string): Promise<string | null> {
  const cleanPhone = phone.replace(/\D/g, "").replace(/^51(?=9\d{8}$)/, "");
  const db = await getDb();
  const [order] = await db
    .select({ code: orders.code, phone: orders.phone, accessToken: orders.accessToken })
    .from(orders)
    .where(eq(orders.code, code.trim().toUpperCase()))
    .limit(1);
  if (!order || !sameToken(order.phone, cleanPhone)) return null;
  return `/pedido/${order.code}?t=${order.accessToken}`;
}

/** Staff search by order code, customer name or phone. */
export async function searchOrders(q: string) {
  const term = q.trim().slice(0, 60);
  const db = await getDb();
  const like = `%${term.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
  const digits = term.replace(/\D/g, "");
  return db
    .select()
    .from(orders)
    .where(
      or(
        ilike(orders.code, like),
        ilike(orders.customerName, like),
        digits.length >= 3 ? ilike(orders.phone, `%${digits}%`) : undefined,
      ),
    )
    .orderBy(desc(orders.createdAt))
    .limit(50);
}

/** Start of today in Lima (UTC-5, no daylight saving). */
function startOfLimaDay(now = new Date()) {
  const lima = new Date(now.getTime() - 5 * 3600 * 1000);
  return new Date(Date.UTC(lima.getUTCFullYear(), lima.getUTCMonth(), lima.getUTCDate()) + 5 * 3600 * 1000);
}

export async function todaySummary() {
  const db = await getDb();
  const since = startOfLimaDay();
  const [paid] = await db
    .select({ n: count(), total: sum(orders.totalCents) })
    .from(orders)
    .where(and(isNotNull(orders.paidAt), gte(orders.paidAt, since), ne(orders.status, "cancelado")));
  const [created] = await db.select({ n: count() }).from(orders).where(gte(orders.createdAt, since));
  return { paidCount: paid.n, paidCents: Number(paid.total ?? 0), newCount: created.n };
}

/** Other orders that used the same Yape/Plin operation number: a reused voucher. */
export async function operationReuse(paymentId: string, operationNumber: string | null) {
  if (!operationNumber) return [];
  const db = await getDb();
  return db
    .select({ code: orders.code, status: payments.status })
    .from(payments)
    .innerJoin(orders, eq(payments.orderId, orders.id))
    .where(and(eq(payments.operationNumber, operationNumber), ne(payments.id, paymentId)));
}
