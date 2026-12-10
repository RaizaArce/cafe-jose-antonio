import "server-only";

import { and, desc, eq, inArray, isNotNull, ne } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { PaymentMethod } from "@/db/schema";
import { getSetting } from "@/lib/catalog";
import { notifyAgent } from "@/lib/agent";
import { takeStockForPaidOrder } from "@/lib/sales";

// Vouchers sent through the WhatsApp assistant. The assistant reads the
// screenshot, but a screenshot proves nothing: a person checks the money in
// the bank or Yape app and approves or rejects it here.

const { orders, payments, orderEvents, orderItems, productPresentations, staffUsers } = schema;

export const VOUCHER_METHODS = ["yape", "plin", "transferencia"] as const satisfies readonly PaymentMethod[];

export type AgentVoucher = {
  method: (typeof VOUCHER_METHODS)[number];
  voucherFile: string;
  operationNumber: string | null;
  aiAmountCents: number | null;
  aiPaidAt: string | null;
  aiPayee: string | null;
  aiBank: string | null;
  aiNote: string | null;
};

/** The assistant uploads a voucher: the order waits for a person. */
export async function submitAgentVoucher(code: string, v: AgentVoucher): Promise<{ error?: string; status?: string }> {
  const db = await getDb();
  return db.transaction(async (tx) => {
    const [o] = await tx.select().from(orders).where(eq(orders.code, code)).for("update");
    if (!o) return { error: "pedido_no_existe" };
    if (o.status === "pago_en_revision") return { error: "ya_hay_un_comprobante_en_revision" };
    if (o.status !== "pendiente_pago") return { error: "el_pedido_no_espera_pago" };
    await tx.insert(payments).values({ orderId: o.id, status: "en_revision", amountCents: o.totalCents, ...v });
    await tx.update(orders).set({ status: "pago_en_revision", updatedAt: new Date() }).where(eq(orders.id, o.id));
    const read = v.aiAmountCents !== null ? ` (la IA leyó S/ ${(v.aiAmountCents / 100).toFixed(2)})` : "";
    await tx.insert(orderEvents).values({ orderId: o.id, actor: "agente", message: `Comprobante recibido por WhatsApp${read}. Falta verificación.` });
    return { status: "pago_en_revision" };
  });
}

// ── Automatic checks ────────────────────────────────────────────────────

export type Check = { label: string; state: "ok" | "warn" | "bad"; detail: string };

const words = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !["cafe", "cacao", "sac", "eirl", "srl", "the"].includes(w));

function checks(p: { aiAmountCents: number | null; amountCents: number; aiPayee: string | null; aiPaidAt: string | null; operationNumber: string | null; createdAt: Date }, reused: string[], payeeNames: string[], phoneDigits: string): Check[] {
  const out: Check[] = [];
  if (p.aiAmountCents === null) out.push({ label: "Monto", state: "warn", detail: "La IA no pudo leer el monto: míralo en la captura." });
  else if (p.aiAmountCents === p.amountCents) out.push({ label: "Monto", state: "ok", detail: `Coincide con el total (S/ ${(p.amountCents / 100).toFixed(2)}).` });
  else
    out.push({
      label: "Monto",
      state: "bad",
      detail: `La captura dice S/ ${(p.aiAmountCents / 100).toFixed(2)} y el pedido es S/ ${(p.amountCents / 100).toFixed(2)}.`,
    });

  if (!p.operationNumber) out.push({ label: "N.º de operación", state: "warn", detail: "No se leyó número de operación." });
  else if (reused.length) out.push({ label: "N.º de operación", state: "bad", detail: `Ya se usó en: ${reused.join(", ")}. Posible captura repetida.` });
  else out.push({ label: "N.º de operación", state: "ok", detail: `${p.operationNumber}, no se repite en otros pedidos.` });

  if (!p.aiPayee) out.push({ label: "Destinatario", state: "warn", detail: "No se leyó a quién se pagó." });
  else {
    const got = words(p.aiPayee);
    const digits = p.aiPayee.replace(/\D/g, "");
    const match = payeeNames.some((n) => words(n).some((w) => got.includes(w))) || (digits.length >= 3 && phoneDigits.endsWith(digits.slice(-3)));
    out.push(
      match
        ? { label: "Destinatario", state: "ok", detail: `«${p.aiPayee}» parece la cuenta del negocio.` }
        : { label: "Destinatario", state: "bad", detail: `«${p.aiPayee}» no se parece a la cuenta del negocio.` },
    );
  }

  out.push(
    p.aiPaidAt
      ? { label: "Fecha", state: "warn", detail: `La captura dice «${p.aiPaidAt}». Comprueba que sea reciente (llegó el ${p.createdAt.toLocaleString("es-PE", { timeZone: "America/Lima" })}).` }
      : { label: "Fecha", state: "warn", detail: "No se leyó la fecha." },
  );
  return out;
}

// ── Lists ───────────────────────────────────────────────────────────────

export async function paymentsToVerify() {
  const db = await getDb();
  const rows = await db
    .select({ payment: payments, order: orders })
    .from(payments)
    .innerJoin(orders, eq(orders.id, payments.orderId))
    .where(eq(payments.status, "en_revision"))
    .orderBy(payments.createdAt);
  if (!rows.length) return [];
  const [titular, yape, plin] = await Promise.all([getSetting("pago_titular"), getSetting("pago_yape"), getSetting("pago_plin")]);
  const ops = rows.map((r) => r.payment.operationNumber).filter((x): x is string => !!x);
  const others = ops.length
    ? await db
        .select({ op: payments.operationNumber, id: payments.id, code: orders.code })
        .from(payments)
        .innerJoin(orders, eq(orders.id, payments.orderId))
        .where(and(inArray(payments.operationNumber, ops), ne(payments.status, "rechazado")))
    : [];
  const items = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, rows.map((r) => r.order.id)));
  return rows.map(({ payment: p, order: o }) => ({
    payment: p,
    order: o,
    items: items.filter((i) => i.orderId === o.id),
    checks: checks(
      p,
      others.filter((x) => x.op === p.operationNumber && x.id !== p.id).map((x) => x.code),
      [titular],
      `${yape}${plin}`.replace(/\D/g, ""),
    ),
  }));
}

export async function recentlyReviewed(limit = 15) {
  const db = await getDb();
  return db
    .select({ id: payments.id, status: payments.status, method: payments.method, amountCents: payments.amountCents, reviewedAt: payments.reviewedAt, note: payments.reviewNote, code: orders.code, by: staffUsers.name })
    .from(payments)
    .innerJoin(orders, eq(orders.id, payments.orderId))
    .leftJoin(staffUsers, eq(staffUsers.id, payments.reviewedBy))
    .where(and(inArray(payments.status, ["aprobado", "rechazado"]), isNotNull(payments.voucherFile)))
    .orderBy(desc(payments.reviewedAt))
    .limit(limit);
}

export async function countToVerify() {
  const db = await getDb();
  const rows = await db.select({ id: payments.id }).from(payments).where(eq(payments.status, "en_revision"));
  return rows.length;
}

// ── Decisions ───────────────────────────────────────────────────────────

class Abort extends Error {}

export async function approvePayment(paymentId: string, staffId: string): Promise<{ error?: string }> {
  const db = await getDb();
  let code = "";
  try {
    await db.transaction(async (tx) => {
      const [row] = await tx
        .select({ p: payments, o: orders })
        .from(payments)
        .innerJoin(orders, eq(orders.id, payments.orderId))
        .where(eq(payments.id, paymentId))
        .for("update");
      if (!row || row.p.status !== "en_revision") throw new Abort("Este pago ya fue revisado.");
      if (row.o.status !== "pago_en_revision") throw new Abort("El pedido ya no está esperando verificación.");
      // Stock must be there before the order is confirmed to the customer.
      const lines = await tx.select().from(orderItems).where(eq(orderItems.orderId, row.o.id));
      const ids = lines.map((l) => l.presentationId).filter((x): x is string => !!x);
      if (ids.length) {
        const sizes = await tx.select().from(productPresentations).where(inArray(productPresentations.id, ids));
        for (const l of lines) {
          const s = sizes.find((x) => x.id === l.presentationId);
          if (s && s.stock !== null && s.stock < l.qty) throw new Abort(`No hay stock de ${l.name} ${l.presentation ?? ""} (quedan ${s.stock}). Registra la entrada de stock o anula el pedido.`);
        }
      }
      const now = new Date();
      await tx.update(payments).set({ status: "aprobado", reviewedAt: now, reviewedBy: staffId }).where(eq(payments.id, paymentId));
      await tx.update(orders).set({ status: "pagado", paidAt: now, updatedAt: now }).where(eq(orders.id, row.o.id));
      await tx.insert(orderEvents).values({ orderId: row.o.id, actor: "admin", message: "Pago verificado y aprobado." });
      await takeStockForPaidOrder(tx, row.o.id);
      code = row.o.code;
    });
  } catch (e) {
    if (e instanceof Abort) return { error: e.message };
    throw e;
  }
  await notifyAgent({ evento: "pago_aprobado", codigo: code });
  return {};
}

export async function rejectPayment(paymentId: string, staffId: string, reason: string): Promise<{ error?: string }> {
  const db = await getDb();
  let code = "";
  try {
    await db.transaction(async (tx) => {
      const [row] = await tx
        .select({ p: payments, o: orders })
        .from(payments)
        .innerJoin(orders, eq(orders.id, payments.orderId))
        .where(eq(payments.id, paymentId))
        .for("update");
      if (!row || row.p.status !== "en_revision") throw new Abort("Este pago ya fue revisado.");
      const now = new Date();
      await tx.update(payments).set({ status: "rechazado", reviewedAt: now, reviewedBy: staffId, reviewNote: reason }).where(eq(payments.id, paymentId));
      if (row.o.status === "pago_en_revision") await tx.update(orders).set({ status: "pendiente_pago", updatedAt: now }).where(eq(orders.id, row.o.id));
      await tx.insert(orderEvents).values({ orderId: row.o.id, actor: "admin", message: `Comprobante rechazado: ${reason}` });
      code = row.o.code;
    });
  } catch (e) {
    if (e instanceof Abort) return { error: e.message };
    throw e;
  }
  await notifyAgent({ evento: "pago_rechazado", codigo: code, motivo: reason });
  return {};
}

// ── Payment details for customers ───────────────────────────────────────

export async function paymentDetails() {
  const [titular, yape, plin, cuentas, instrucciones] = await Promise.all([
    getSetting("pago_titular"),
    getSetting("pago_yape"),
    getSetting("pago_plin"),
    getSetting("pago_cuentas"),
    getSetting("pago_instrucciones"),
  ]);
  return {
    titular,
    yape: yape || null,
    plin: plin || null,
    cuentas: cuentas
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean),
    instrucciones,
  };
}
