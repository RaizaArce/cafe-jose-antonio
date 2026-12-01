import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

// Card payments go through a gateway (Culqi, Izipay or Mercado Pago once the
// owner picks one). Every provider follows the same shape: we create a
// checkout, the customer pays on the provider's page, and the provider calls
// our webhook. Only the webhook marks an order as paid.
//
// The prototype ships a simulated provider ("prueba") with the same flow: its
// checkout page lives at /pago-prueba and it signs its webhook events with
// PAYMENT_WEBHOOK_SECRET. A real provider is a new implementation of this type.

export type GatewayEvent = {
  paymentId: string;
  status: "aprobado" | "rechazado";
  providerRef: string;
};

export type PaymentGateway = {
  name: string;
  checkoutUrl(paymentId: string): string;
  /** Verifies the signature and parses the event, or returns null if it is not authentic. */
  parseWebhook(rawBody: string, signature: string | null): GatewayEvent | null;
};

function secret() {
  const s = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!s) throw new Error("Falta PAYMENT_WEBHOOK_SECRET en .env.local");
  return s;
}

export function signTestEvent(rawBody: string) {
  return createHmac("sha256", secret()).update(rawBody).digest("hex");
}

const testGateway: PaymentGateway = {
  name: "prueba",
  checkoutUrl: (paymentId) => `/pago-prueba/${paymentId}`,
  parseWebhook(rawBody, signature) {
    if (!signature) return null;
    const expected = Buffer.from(signTestEvent(rawBody), "hex");
    const given = Buffer.from(signature, "hex");
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    try {
      const e = JSON.parse(rawBody) as GatewayEvent;
      if (typeof e.paymentId !== "string" || typeof e.providerRef !== "string") return null;
      if (e.status !== "aprobado" && e.status !== "rechazado") return null;
      return e;
    } catch {
      return null;
    }
  },
};

export const gateway: PaymentGateway = testGateway;
