"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { gateway, signTestEvent } from "@/lib/payments/gateway";
import { features } from "@/lib/features";
import { applyGatewayEvent, getPaymentWithOrder } from "@/lib/orders";

// Plays the gateway's part: it signs an event and hands it to the same
// verification and handler the public webhook uses.
export async function simulateGatewayResult(paymentId: string, status: "aprobado" | "rechazado") {
  if (!features.shop) redirect("/");
  const row = await getPaymentWithOrder(paymentId);
  if (!row || row.payment.method !== "tarjeta") redirect("/");

  const body = JSON.stringify({ paymentId, status, providerRef: `PRUEBA-${randomBytes(4).toString("hex").toUpperCase()}` });
  const event = gateway.parseWebhook(body, signTestEvent(body));
  if (event) await applyGatewayEvent(event);

  redirect(`/pedido/${row.order.code}?t=${row.order.accessToken}`);
}
