import { z } from "zod";
import { agentAuthorized, unauthorized } from "@/lib/agent";
import { submitAgentVoucher, VOUCHER_METHODS } from "@/lib/payments-review";
import { saveVoucher } from "@/lib/vouchers";

const fields = z.object({
  metodo: z.enum(VOUCHER_METHODS),
  monto: z
    .string()
    .trim()
    .regex(/^\d{1,6}([.,]\d{1,2})?$/)
    .transform((s) => Math.round(Number(s.replace(",", ".")) * 100))
    .nullish(),
  operacion: z.string().trim().max(40).nullish(),
  fecha: z.string().trim().max(40).nullish(),
  destinatario: z.string().trim().max(120).nullish(),
  banco: z.string().trim().max(60).nullish(),
  nota: z.string().trim().max(300).nullish(),
});

const empty = (v: FormDataEntryValue | null) => (typeof v === "string" && v.trim() ? v : undefined);

/**
 * multipart/form-data: `imagen` (JPG/PNG/WebP, 8 MB) plus what the assistant
 * read. The order moves to "pago_en_revision" until a person decides.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/agente/pedidos/[code]/comprobante">) {
  if (!agentAuthorized(request)) return unauthorized();
  const { code } = await ctx.params;
  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: "se_espera_multipart" }, { status: 400 });
  const image = form.get("imagen");
  if (!(image instanceof File)) return Response.json({ error: "falta_imagen" }, { status: 400 });
  const parsed = fields.safeParse({
    metodo: form.get("metodo"),
    monto: empty(form.get("monto")),
    operacion: empty(form.get("operacion")),
    fecha: empty(form.get("fecha")),
    destinatario: empty(form.get("destinatario")),
    banco: empty(form.get("banco")),
    nota: empty(form.get("nota")),
  });
  if (!parsed.success) return Response.json({ error: "datos_invalidos", detalle: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) }, { status: 400 });
  const saved = await saveVoucher(image);
  if ("error" in saved) return Response.json({ error: "imagen_invalida", detalle: saved.error }, { status: 400 });
  const v = parsed.data;
  const r = await submitAgentVoucher(code.toUpperCase(), {
    method: v.metodo,
    voucherFile: saved.file,
    operationNumber: v.operacion ?? null,
    aiAmountCents: v.monto ?? null,
    aiPaidAt: v.fecha ?? null,
    aiPayee: v.destinatario ?? null,
    aiBank: v.banco ?? null,
    aiNote: v.nota ?? null,
  });
  if (r.error) return Response.json({ error: r.error }, { status: r.error === "pedido_no_existe" ? 404 : 409 });
  return Response.json({ codigo: code.toUpperCase(), estado: r.status, mensaje: "Comprobante recibido. Una persona lo verificará." }, { status: 202 });
}
