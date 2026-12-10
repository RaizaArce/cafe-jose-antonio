"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { ADMIN_ROLES, requireStaff, requireVerifier } from "@/lib/admin-auth";
import { setSetting } from "@/lib/catalog";
import { approvePayment, rejectPayment } from "@/lib/payments-review";
import { notifyAgent } from "@/lib/agent";
import { cancelSale, createSale, deliverSale, getSale, PANEL_METHODS, paySale } from "@/lib/sales";

export type SaleState = { error?: string; saved?: boolean };

const ALL: ("super" | "admin" | "vendedor")[] = ["super", "admin", "vendedor"];

const saleSchema = z.object({
  channel: z.enum(["tienda", "whatsapp"]),
  customerName: z.string().trim().max(80).transform((s) => s || null),
  phone: z.string().trim().max(20).transform((s) => s || null),
  notes: z.string().trim().max(300).transform((s) => s || null),
  paid: z.boolean(),
  method: z.enum(PANEL_METHODS).nullable(),
  discountCents: z.number().int().min(0).max(10_000_000),
  lines: z
    .array(
      z.object({
        presentationId: z.string().uuid(),
        option: z.string().nullable(),
        qty: z.number().int().min(1, "Cantidad mínima: 1.").max(999),
      }),
    )
    .min(1, "Añade al menos un producto.")
    .max(50),
});

export type SalePayload = z.input<typeof saleSchema>;

/** Called from the sale screen with the whole cart as JSON. */
export async function registerSale(payload: SalePayload): Promise<{ error?: string; code?: string }> {
  const me = await requireStaff(ALL);
  const parsed = saleSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Revisa la venta." };
  const v = parsed.data;
  if (v.paid && !v.method) return { error: "Elige cómo pagó el cliente." };
  if (v.channel === "whatsapp" && !v.phone) return { error: "Para WhatsApp escribe el celular del cliente." };
  const r = await createSale(v, me.id);
  if (r.code) refresh();
  return r;
}

export async function markSalePaid(code: string, _prev: SaleState, form: FormData): Promise<SaleState> {
  const me = await requireStaff(ALL);
  const method = z.enum(PANEL_METHODS).safeParse(form.get("method"));
  if (!method.success) return { error: "Elige cómo pagó el cliente." };
  const r = await paySale(code, method.data, me.id);
  if (r.error) return r;
  refresh();
  return { saved: true };
}

/** Only administrators can cancel: it puts stock back. */
export async function voidSale(code: string, _prev: SaleState, form: FormData): Promise<SaleState> {
  const me = await requireStaff(ADMIN_ROLES);
  const reason = String(form.get("reason") ?? "").trim().slice(0, 200);
  if (!reason) return { error: "Escribe el motivo de la anulación." };
  const r = await cancelSale(code, reason, me.id);
  if (r.error) return r;
  const sale = await getSale(code);
  if (sale?.source === "agente") await notifyAgent({ evento: "pedido_anulado", codigo: sale.code, motivo: reason });
  refresh();
  return { saved: true };
}

export async function markSaleDelivered(code: string) {
  await requireStaff(ALL);
  await deliverSale(code);
  refresh();
}

// ── Vouchers from the WhatsApp assistant ───────────────────────────────

export async function approveVoucher(paymentId: string): Promise<SaleState> {
  const me = await requireVerifier();
  const r = await approvePayment(paymentId, me.id);
  if (r.error) return r;
  refresh();
  return { saved: true };
}

export async function rejectVoucher(paymentId: string, _prev: SaleState, form: FormData): Promise<SaleState> {
  const me = await requireVerifier();
  const preset = String(form.get("preset") ?? "").trim();
  const extra = String(form.get("reason") ?? "").trim().slice(0, 200);
  const reason = [preset, extra].filter(Boolean).join(". ");
  if (!reason) return { error: "Elige o escribe el motivo: la IA se lo explicará al cliente." };
  const r = await rejectPayment(paymentId, me.id, reason);
  if (r.error) return r;
  refresh();
  return { saved: true };
}

export async function savePaymentDetails(_prev: SaleState, form: FormData): Promise<SaleState> {
  await requireStaff(ADMIN_ROLES);
  const get = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const titular = get("pago_titular", 80);
  if (!titular) return { error: "Escribe el titular de las cuentas." };
  await Promise.all([
    setSetting("pago_titular", titular),
    setSetting("pago_yape", get("pago_yape", 20)),
    setSetting("pago_plin", get("pago_plin", 20)),
    setSetting("pago_cuentas", get("pago_cuentas", 1000)),
    setSetting("pago_instrucciones", get("pago_instrucciones", 400)),
  ]);
  refresh();
  return { saved: true };
}
