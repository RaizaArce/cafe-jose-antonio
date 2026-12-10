// Labels and rules shared by the customer pages, the admin panel and (later)
// the sales agent. No server code here, so client components can import it.

import type { DeliveryMethod, OrderStatus, PaymentMethod } from "@/db/schema";

export const statusLabel: Record<OrderStatus, string> = {
  pendiente_pago: "Pendiente de pago",
  pago_en_revision: "Pago en revisión",
  pagado: "Pagado · por preparar",
  preparando: "En preparación",
  enviado: "Enviado",
  listo_recojo: "Listo para recoger",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

/** What the customer reads on their order page. */
export const statusForCustomer: Record<OrderStatus, string> = {
  pendiente_pago: "Tu pedido está registrado. Solo falta el pago.",
  pago_en_revision: "Recibimos tu comprobante. Lo confirmamos en horario de atención y te avisamos.",
  pagado: "¡Pago confirmado! Ya estamos preparando tu pedido.",
  preparando: "Estamos preparando tu pedido.",
  enviado: "Tu pedido va en camino.",
  listo_recojo: "Tu pedido está listo. Puedes recogerlo en Torres Paz 792.",
  entregado: "Pedido entregado. ¡Gracias por elegirnos!",
  cancelado: "Este pedido fue cancelado.",
};

export const deliveryLabel: Record<DeliveryMethod, string> = {
  recojo: "Recojo en tienda",
  chiclayo: "Delivery en Chiclayo",
  provincia: "Envío a provincia",
};

export const paymentMethodLabel: Record<PaymentMethod, string> = {
  yape: "Yape",
  plin: "Plin",
  tarjeta: "Tarjeta (pasarela)",
  efectivo: "Efectivo",
  pos: "Tarjeta (POS en tienda)",
  transferencia: "Transferencia",
};

// Next states the staff can move an order to. Payment states are reached
// through the payment flow, never by hand, except cancelling.
export function nextStatuses(status: OrderStatus, delivery: DeliveryMethod): OrderStatus[] {
  switch (status) {
    case "pendiente_pago":
    case "pago_en_revision":
      return ["cancelado"];
    case "pagado":
      return ["preparando", "cancelado"];
    case "preparando":
      return [delivery === "recojo" ? "listo_recojo" : "enviado", "cancelado"];
    case "enviado":
    case "listo_recojo":
      return ["entregado"];
    default:
      return [];
  }
}

// Shop's Yape/Plin account shown at checkout (prototype: the shop's WhatsApp number).
export const walletAccount = {
  number: "949 854 948",
  holder: "Café & Cacao José Antonio",
};

export const grindLabel = { grano: "En grano", molido: "Molido" } as const;

export const docTypeLabel = { boleta: "Boleta", factura: "Factura" } as const;
