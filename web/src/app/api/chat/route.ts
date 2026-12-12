import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import { allowMessage, askAssistant, chatConfigured, MAX_MESSAGE } from "./assistant";

const schema = z.object({
  mensaje: z.string().trim().min(1).max(MAX_MESSAGE),
  sesion: z.uuid().optional(),
});

const fail = (error: string, status: number) => Response.json({ error }, { status });

// One message from the chat of /asistente. `sesion` keeps the conversation's
// thread; the first answer brings it.
export async function POST(request: Request) {
  if (!chatConfigured()) return fail("El chat no está disponible por ahora.", 503);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(`Escribe un mensaje de hasta ${MAX_MESSAGE} caracteres.`, 400);

  const h = request.headers;
  const ip = h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allowMessage(createHash("sha256").update(ip).digest("hex"))) {
    return fail("Recibimos muchos mensajes seguidos. Espera unos minutos o escríbenos por WhatsApp.", 429);
  }

  const sesion = parsed.data.sesion ?? randomUUID();
  try {
    return Response.json({ sesion, respuesta: await askAssistant(sesion, parsed.data.mensaje) });
  } catch (err) {
    console.error("[chat]", err instanceof Error ? err.message : err);
    return fail("No pude responder en este momento. Inténtalo de nuevo o escríbenos por WhatsApp.", 502);
  }
}
