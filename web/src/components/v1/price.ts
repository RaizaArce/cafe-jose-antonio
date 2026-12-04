import type { PublicProduct } from "@/lib/catalog";
import { formatCents } from "@/lib/money";

// "Desde S/ 23.00" from the cheapest priced presentation; never invents a price.
export function priceLine(p: PublicProduct) {
  const priced = p.presentations.filter((s) => s.priceCents !== null);
  if (!priced.length) return { text: "Precio por confirmar", from: null as null | (typeof priced)[number] };
  const cheapest = priced.reduce((a, b) => ((a.priceCents ?? 0) <= (b.priceCents ?? 0) ? a : b));
  const prefix = p.presentations.length > 1 ? "Desde " : "";
  return { text: `${prefix}${formatCents(cheapest.priceCents!)}`, from: cheapest };
}
