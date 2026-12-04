"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { features, SHOP_CLOSED } from "@/lib/features";
import { lookupOrder } from "@/lib/orders";

export type LookupState = { error?: string };

// Slows down guessing order codes: 10 misses per address per 15 minutes.
const misses = new Map<string, { n: number; until: number }>();

export async function findOrder(_prev: LookupState, form: FormData): Promise<LookupState> {
  if (!features.shop) return { error: SHOP_CLOSED };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const m = misses.get(ip);
  if (m && m.n >= 10 && m.until > Date.now()) return { error: "Demasiados intentos. Espera unos minutos o escríbenos por WhatsApp." };

  const code = String(form.get("code") ?? "").trim();
  const phone = String(form.get("phone") ?? "");
  if (!code || !phone) return { error: "Escribe tu número de pedido y tu celular." };

  const url = await lookupOrder(code.toUpperCase().startsWith("JA-") ? code : `JA-${code}`, phone);
  if (!url) {
    const fresh = !m || m.until < Date.now();
    misses.set(ip, { n: fresh ? 1 : m.n + 1, until: Date.now() + 15 * 60 * 1000 });
    return { error: "No encontramos un pedido con ese número y celular. Revisa los datos." };
  }
  misses.delete(ip);
  redirect(url);
}
