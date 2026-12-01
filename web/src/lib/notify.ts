// Ready-to-send WhatsApp messages for the customer, one per order state. The
// staff sends them with one tap from the panel (free); automatic sending via
// the WhatsApp Business API comes after the prototype.

import type { Order, Payment } from "@/db/schema";
import { formatCents } from "@/lib/money";

export function customerMessage(order: Order, lastPayment: Payment | undefined, link: string): string {
  const name = order.customerName.split(" ")[0];
  const hi = `Hola ${name}, te escribimos de Café & Cacao José Antonio.`;
  switch (order.status) {
    case "pendiente_pago":
      return lastPayment?.status === "rechazado"
        ? `${hi} No pudimos confirmar el pago de tu pedido ${order.code}${lastPayment.reviewNote ? `: ${lastPayment.reviewNote}` : "."} Puedes volver a pagar aquí: ${link}`
        : `${hi} Registramos tu pedido ${order.code} por ${formatCents(order.totalCents)}. Puedes pagarlo con Yape, Plin o tarjeta aquí: ${link}`;
    case "pago_en_revision":
      return `${hi} Recibimos tu comprobante del pedido ${order.code}. En breve lo confirmamos.`;
    case "pagado":
      return `${hi} ¡Confirmamos tu pago del pedido ${order.code}! Ya lo estamos preparando. Puedes seguirlo aquí: ${link}`;
    case "preparando":
      return `${hi} Estamos preparando tu pedido ${order.code}. Te avisamos apenas salga.`;
    case "enviado":
      return `${hi} Tu pedido ${order.code} va en camino${
        order.trackingCode ? ` (${order.carrier ? `${order.carrier}, ` : ""}guía ${order.trackingCode})` : ""
      }. Síguelo aquí: ${link}`;
    case "listo_recojo":
      return `${hi} Tu pedido ${order.code} está listo para recoger en Torres Paz 792, Chiclayo. Atendemos de lunes a sábado, de 8:00 a 13:00 y de 15:00 a 20:00.`;
    case "entregado":
      return `${hi} ¡Gracias por tu compra! Esperamos que disfrutes tu café. Cualquier comentario nos ayuda mucho.`;
    case "cancelado":
      return `${hi} Tu pedido ${order.code} fue cancelado. Si fue un error o quieres hacerlo de nuevo, respóndenos por aquí.`;
  }
}

export function whatsappLink(phone: string, text: string) {
  return `https://wa.me/51${phone}?text=${encodeURIComponent(text)}`;
}
