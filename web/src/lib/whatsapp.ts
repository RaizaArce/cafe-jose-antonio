import { business } from "@/data/site";
import { formatCents } from "@/lib/money";

// "Comprar por WhatsApp" (spec 4.3): the message carries product,
// presentation, price, quantity and a link back to the product. Without a
// confirmed price it asks for one instead of inventing it.

export type BuyMessage = {
  product: string;
  presentation?: string;
  option?: string; // grind
  priceCents: number | null;
  quantity: number;
  url: string;
};

export function buyMessage(m: BuyMessage): string {
  const name = [m.product, m.presentation].filter(Boolean).join(" · ") + (m.option ? ` (${m.option})` : "");
  return [
    m.priceCents === null ? "¡Hola! Quiero consultar el precio de:" : "¡Hola! Quiero comprar:",
    `• Producto: ${name}`,
    `• Precio: ${m.priceCents === null ? "por confirmar" : `${formatCents(m.priceCents)} c/u`}`,
    `• Cantidad: ${m.quantity}`,
    `• Enlace: ${m.url}`,
  ].join("\n");
}

export function whatsappLink(text?: string): string {
  return `https://wa.me/${business.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
