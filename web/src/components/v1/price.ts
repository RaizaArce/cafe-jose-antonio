import type { PublicProduct } from "@/lib/catalog";
import { formatCents } from "@/lib/money";

// "Desde S/ 23.00" from the cheapest priced presentation that can be bought
// (all of them when the product is sold out); never invents a price. `size` is
// the presentation the card's button adds to the order.
export function priceLine(p: PublicProduct) {
  const buyable = p.presentations.filter((s) => s.available);
  const pool = buyable.length ? buyable : p.presentations;
  const priced = pool.filter((s) => s.priceCents !== null);
  if (!priced.length) return { text: "Precio por confirmar", from: null, size: pool[0] };
  const cheapest = priced.reduce((a, b) => ((a.priceCents ?? 0) <= (b.priceCents ?? 0) ? a : b));
  return { text: `${pool.length > 1 ? "Desde " : ""}${formatCents(cheapest.priceCents!)}`, from: cheapest, size: cheapest };
}
