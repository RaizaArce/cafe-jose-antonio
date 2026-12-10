import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// The door for the WhatsApp assistant (built separately, e.g. with n8n).
// It calls /api/agente/* with `Authorization: Bearer <AGENT_API_KEY>`, and we
// tell it about payment decisions by POSTing to AGENT_WEBHOOK_URL, signed with
// the same key (header X-Firma: hex HMAC-SHA256 of the body).
// Contract: docs/api-asistente.md.

function key() {
  const k = process.env.AGENT_API_KEY;
  return k && k.length >= 32 ? k : null;
}

export function agentConfigured() {
  return { key: !!key(), webhook: !!process.env.AGENT_WEBHOOK_URL };
}

/** True when the request carries the assistant's key. */
export function agentAuthorized(request: Request) {
  const k = key();
  if (!k) return false;
  const given = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  // Compare digests: equal length, and the key's length does not leak.
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(k).digest();
  return timingSafeEqual(a, b);
}

export const unauthorized = () => Response.json({ error: "no_autorizado" }, { status: 401 });

export type AgentEvent = { evento: "pago_aprobado" | "pago_rechazado" | "pedido_anulado"; codigo: string; motivo?: string };

/** Tells the assistant about a decision. Never blocks or breaks the panel. */
export async function notifyAgent(event: AgentEvent) {
  const url = process.env.AGENT_WEBHOOK_URL;
  const k = key();
  if (!url || !k) return;
  const body = JSON.stringify({ ...event, fecha: new Date().toISOString() });
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Firma": createHmac("sha256", k).update(body).digest("hex") },
      body,
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.error("[asistente] no se pudo avisar:", event.evento, event.codigo, err instanceof Error ? err.message : err);
  }
}
