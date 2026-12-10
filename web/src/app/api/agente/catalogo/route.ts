import { agentAuthorized, unauthorized } from "@/lib/agent";
import { listPublicCatalog } from "@/lib/catalog";
import { grindLabel } from "@/lib/order-labels";
import { paymentDetails } from "@/lib/payments-review";
import { listSellable } from "@/lib/sales";

// What the assistant may offer: published products, each size with its id,
// price (null = por confirmar: never quote one), and stock state.
export async function GET(request: Request) {
  if (!agentAuthorized(request)) return unauthorized();
  const [catalog, sellable, pago] = await Promise.all([listPublicCatalog(), listSellable(), paymentDetails()]);
  const stock = new Map(sellable.map((s) => [s.presentationId, s.stock]));
  return Response.json(
    {
      productos: catalog.map((p) => ({
        id: p.id,
        codigo: p.code,
        nombre: p.name,
        categoria: p.category,
        descripcion: p.description,
        moliendas: p.options.map((o) => ({ valor: o, etiqueta: grindLabel[o as keyof typeof grindLabel] ?? o })),
        presentaciones: p.presentations.map((s) => {
          const st = stock.get(s.id) ?? null;
          return {
            id: s.id,
            etiqueta: s.label,
            precio: s.priceCents === null ? null : s.priceCents / 100,
            precioValidado: s.priceValidated,
            disponible: s.available && s.priceCents !== null,
            stock: st === null ? "sin_control" : st <= 0 ? "agotado" : st <= 3 ? "pocas_unidades" : "disponible",
          };
        }),
      })),
      pago,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
