import { z } from "zod";
import { agentAuthorized, unauthorized } from "@/lib/agent";
import { paymentDetails } from "@/lib/payments-review";
import { createSale } from "@/lib/sales";

const body = z.object({
  cliente: z.object({ nombre: z.string().trim().min(1).max(80), celular: z.string().trim().min(6).max(20) }),
  items: z
    .array(z.object({ presentacionId: z.string().uuid(), cantidad: z.number().int().min(1).max(99), molienda: z.enum(["grano", "molido"]).nullish() }))
    .min(1)
    .max(30),
  nota: z.string().trim().max(300).nullish(),
});

/** Creates an order waiting for payment. Prices always come from the database. */
export async function POST(request: Request) {
  if (!agentAuthorized(request)) return unauthorized();
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "datos_invalidos", detalle: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) }, { status: 400 });
  const v = parsed.data;
  const r = await createSale(
    {
      channel: "agente",
      customerName: v.cliente.nombre,
      phone: v.cliente.celular,
      notes: v.nota ?? null,
      paid: false,
      method: null,
      discountCents: 0,
      lines: v.items.map((i) => ({ presentationId: i.presentacionId, qty: i.cantidad, option: i.molienda ?? null })),
    },
    null,
  );
  if (r.error) return Response.json({ error: "no_se_pudo_crear", detalle: r.error }, { status: 422 });
  return Response.json({ codigo: r.code, total: (r.totalCents ?? 0) / 100, estado: "pendiente_pago", pago: await paymentDetails() }, { status: 201 });
}
