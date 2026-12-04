"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { markRead } from "@/lib/messages";
import { orderStatus } from "@/db/schema";
import {
  clearLoginFailures,
  endAdminSession,
  isAdmin,
  loginBlocked,
  passwordMatches,
  recordLoginFailure,
  startAdminSession,
} from "@/lib/admin-auth";
import { addZone, setSetting, updatePresentation, updateProduct, updateZone } from "@/lib/catalog";
import { features, SHOP_CLOSED } from "@/lib/features";
import { moveOrder, reviewWalletPayment } from "@/lib/orders";

export type FormState = { error?: string };

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (loginBlocked(ip)) return { error: "Demasiados intentos. Espera unos minutos." };
  if (!passwordMatches(String(form.get("password") ?? ""))) {
    recordLoginFailure(ip);
    return { error: "Contraseña incorrecta." };
  }
  clearLoginFailures(ip);
  await startAdminSession();
  redirect(features.shop ? "/admin" : "/admin/productos");
}

export async function logout() {
  await endAdminSession();
  redirect("/admin/ingresar");
}

async function guard() {
  if (!(await isAdmin())) redirect("/admin/ingresar");
}

export async function reviewPayment(paymentId: string, approve: boolean, _prev: FormState, form: FormData): Promise<FormState> {
  await guard();
  if (!features.shop) return { error: SHOP_CLOSED };
  const note = String(form.get("note") ?? "").trim().slice(0, 200);
  if (!approve && !note) return { error: "Escribe el motivo para que el cliente sepa qué corregir." };
  const r = await reviewWalletPayment(paymentId, approve, note || undefined);
  if (!r.ok) return { error: r.error };
  refresh();
  return {};
}

const moveSchema = z.object({
  to: z.enum(orderStatus.enumValues),
  carrier: z.string().trim().max(60).optional(),
  trackingCode: z.string().trim().max(60).optional(),
});

export async function changeStatus(code: string, _prev: FormState, form: FormData): Promise<FormState> {
  await guard();
  if (!features.shop) return { error: SHOP_CLOSED };
  const parsed = moveSchema.safeParse({
    to: form.get("to"),
    carrier: form.get("carrier") ?? undefined,
    trackingCode: form.get("trackingCode") ?? undefined,
  });
  if (!parsed.success) return { error: "Acción no válida." };
  const r = await moveOrder(code, parsed.data.to, parsed.data);
  if (!r.ok) return { error: r.error };
  refresh();
  return {};
}

// ── Catalogue and shipping ────────────────────────────────────────────────

const soles = z
  .string()
  .trim()
  .transform((v) => Number(v.replace(",", ".")))
  .pipe(z.number().min(0).max(99999));

export async function saveProduct(id: string, _prev: FormState, form: FormData): Promise<FormState & { saved?: boolean }> {
  await guard();
  const price = soles.safeParse(String(form.get("price") ?? ""));
  if (!price.success || price.data <= 0) return { error: "Precio no válido." };
  await updateProduct(id, { priceCents: Math.round(price.data * 100), available: form.get("available") === "on" });
  refresh();
  return { saved: true };
}

export async function savePresentation(id: string, _prev: FormState, form: FormData): Promise<FormState & { saved?: boolean }> {
  await guard();
  const raw = String(form.get("price") ?? "").trim();
  let priceCents: number | null = null;
  if (raw) {
    const price = soles.safeParse(raw);
    if (!price.success || price.data <= 0) return { error: "Precio no válido. Déjalo vacío si está por confirmar." };
    priceCents = Math.round(price.data * 100);
  }
  const priceValidated = form.get("validated") === "on";
  if (priceValidated && priceCents === null) return { error: "No se puede validar un precio vacío." };
  await updatePresentation(id, { priceCents, priceValidated, available: form.get("available") === "on" });
  refresh();
  return { saved: true };
}

export async function saveZone(id: string, _prev: FormState, form: FormData): Promise<FormState & { saved?: boolean }> {
  await guard();
  const price = soles.safeParse(String(form.get("price") ?? ""));
  const eta = String(form.get("eta") ?? "").trim().slice(0, 40);
  if (!price.success) return { error: "Precio no válido." };
  if (!eta) return { error: "Escribe el tiempo de entrega." };
  await updateZone(id, { cents: Math.round(price.data * 100), eta, active: form.get("active") === "on" });
  refresh();
  return { saved: true };
}

export async function createZone(_prev: FormState, form: FormData): Promise<FormState & { saved?: boolean }> {
  await guard();
  const delivery = form.get("delivery");
  const name = String(form.get("name") ?? "").trim().slice(0, 60);
  const eta = String(form.get("eta") ?? "").trim().slice(0, 40);
  const price = soles.safeParse(String(form.get("price") ?? ""));
  if (delivery !== "chiclayo" && delivery !== "provincia") return { error: "Elige el tipo de envío." };
  if (!name || !eta || !price.success) return { error: "Completa nombre, precio y tiempo de entrega." };
  await addZone({ delivery, name, eta, cents: Math.round(price.data * 100) });
  refresh();
  return { saved: true };
}

export async function saveFreeShipping(_prev: FormState, form: FormData): Promise<FormState & { saved?: boolean }> {
  await guard();
  const price = soles.safeParse(String(form.get("freeFrom") ?? "0") || "0");
  if (!price.success) return { error: "Monto no válido." };
  await setSetting("free_shipping_from_cents", String(Math.round(price.data * 100)));
  refresh();
  return { saved: true };
}

export async function toggleMessageRead(id: string, read: boolean) {
  await guard();
  await markRead(id, read);
  refresh();
}
