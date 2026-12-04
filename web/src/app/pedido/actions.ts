"use server";

import { redirect } from "next/navigation";
import { features, SHOP_CLOSED } from "@/lib/features";
import { gateway } from "@/lib/payments/gateway";
import {
  createOrder,
  getOrderForCustomer,
  startCardPayment,
  submitWalletPayment,
  type NewOrder,
} from "@/lib/orders";
import { saveVoucher } from "@/lib/vouchers";

export type PlaceOrderResult =
  | { ok: true; url: string }
  | { ok: false; errors: Partial<Record<string, string[]>> };

export async function placeOrder(input: NewOrder): Promise<PlaceOrderResult> {
  if (!features.shop) return { ok: false, errors: { form: [SHOP_CLOSED] } };
  // Orders from the website are always "web"; the agent has its own entry point.
  const result = await createOrder({ ...input, source: "web" });
  if (!result.ok) return result;
  return { ok: true, url: `/pedido/${result.code}?t=${result.accessToken}` };
}

export type PayState = { error?: string };

export async function payWithWallet(code: string, token: string, _prev: PayState, form: FormData): Promise<PayState> {
  if (!features.shop) return { error: SHOP_CLOSED };
  const order = await getOrderForCustomer(code, token);
  if (!order) return { error: "No encontramos este pedido." };
  const method = form.get("method");
  if (method !== "yape" && method !== "plin") return { error: "Elige Yape o Plin." };
  const voucher = form.get("voucher");
  if (!(voucher instanceof File)) return { error: "Adjunta la captura de tu pago." };
  const operation = String(form.get("operation") ?? "")
    .replace(/\D/g, "")
    .slice(0, 20);

  const saved = await saveVoucher(voucher);
  if ("error" in saved) return { error: saved.error };
  const done = await submitWalletPayment(order, method, saved.file, operation || undefined);
  if (!done.ok) return { error: done.error };
  redirect(`/pedido/${order.code}?t=${token}`);
}

export async function payWithCard(code: string, token: string): Promise<PayState> {
  if (!features.shop) return { error: SHOP_CLOSED };
  const order = await getOrderForCustomer(code, token);
  if (!order) return { error: "No encontramos este pedido." };
  const started = await startCardPayment(order);
  if (!started.ok) return { error: started.error };
  redirect(gateway.checkoutUrl(started.paymentId));
}
