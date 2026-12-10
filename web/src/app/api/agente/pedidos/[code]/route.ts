import { agentAuthorized, unauthorized } from "@/lib/agent";
import { getSale } from "@/lib/sales";

const ESTADO: Record<string, string> = {
  pendiente_pago: "pendiente_pago",
  pago_en_revision: "pago_en_revision",
  pagado: "pagado",
  preparando: "pagado",
  enviado: "pagado",
  listo_recojo: "pagado",
  entregado: "entregado",
  cancelado: "anulado",
};

/** Order status for the assistant ("¿ya confirmaron mi pago?"). */
export async function GET(request: Request, ctx: RouteContext<"/api/agente/pedidos/[code]">) {
  if (!agentAuthorized(request)) return unauthorized();
  const { code } = await ctx.params;
  const s = await getSale(code);
  if (!s) return Response.json({ error: "pedido_no_existe" }, { status: 404 });
  const last = s.payments.at(-1);
  return Response.json({
    codigo: s.code,
    estado: ESTADO[s.status],
    total: s.totalCents / 100,
    items: s.items.map((i) => ({ nombre: i.name, presentacion: i.presentation, molienda: i.option, cantidad: i.qty, precio: i.unitPriceCents / 100 })),
    ultimoPago: last ? { estado: last.status, motivoRechazo: last.status === "rechazado" ? last.reviewNote : null } : null,
  });
}
