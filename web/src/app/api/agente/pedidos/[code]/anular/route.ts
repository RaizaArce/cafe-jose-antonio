import { agentAuthorized, unauthorized } from "@/lib/agent";
import { cancelSale, getSale } from "@/lib/sales";

/** The customer gave up before paying. Paid orders are cancelled only by staff. */
export async function POST(request: Request, ctx: RouteContext<"/api/agente/pedidos/[code]/anular">) {
  if (!agentAuthorized(request)) return unauthorized();
  const { code } = await ctx.params;
  const s = await getSale(code);
  if (!s) return Response.json({ error: "pedido_no_existe" }, { status: 404 });
  if (s.status !== "pendiente_pago") return Response.json({ error: "solo_se_anula_si_no_hay_pago" }, { status: 409 });
  const r = await cancelSale(s.code, "El cliente desistió (asistente de WhatsApp).", null);
  if (r.error) return Response.json({ error: r.error }, { status: 409 });
  return Response.json({ codigo: s.code, estado: "anulado" });
}
