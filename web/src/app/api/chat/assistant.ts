import "server-only";

import { categoryLabels } from "@/data/cultura";
import { dayNames } from "@/data/site";
import { listArticles } from "@/lib/articles";
import { listPublicCatalog } from "@/lib/catalog";
import { formatCents } from "@/lib/money";
import { grindLabel } from "@/lib/order-labels";
import { getShop } from "@/lib/shop";

// Chat of /asistente. The answers come from an n8n workflow (n8n/asistente-web.json);
// this side sends it each message together with what it may say: the live
// catalogue, the published articles and the shop's data as set in the panel
// (Ajustes → Configuración: WhatsApp, address, hours). So the assistant never
// needs access to the database, and prices always come from the catalogue.
// Setup: docs/asistente-web.md.

export const MAX_MESSAGE = 500;
const TIMEOUT_MS = 40_000;

function settings() {
  const url = process.env.CHAT_WEBHOOK_URL;
  const key = process.env.CHAT_WEBHOOK_KEY;
  return url && key ? { url, key } : null;
}

/** False until the workflow is connected: the page then offers WhatsApp only. */
export const chatConfigured = () => settings() !== null;

/** The only facts the assistant may use, as plain text. */
async function shopContext() {
  const [products, articles, shop] = await Promise.all([listPublicCatalog(), listArticles(), getShop()]);
  const hours = [1, 2, 3, 4, 5, 6, 7].map((d) => `${dayNames[d]}: ${shop.hours[d].map(([a, b]) => `${a}–${b}`).join(" y ") || "cerrado"}`);
  const size = (s: (typeof products)[number]["presentations"][number]) =>
    `${s.label}: ${s.priceCents === null ? "precio por confirmar" : `${formatCents(s.priceCents)}${s.priceValidated ? "" : " (precio referencial)"}${s.available ? "" : ", agotado"}`}`;
  return [
    "## Tienda",
    `Dirección: ${shop.address}, Perú. WhatsApp: ${shop.phoneDisplay}.`,
    `Horario: ${hours.join("; ")}.`,
    "Compra: se eligen los productos en /tienda y se envía el pedido por WhatsApp; ahí se confirman precio final, stock y envío. Pago con Yape o transferencia. Envíos a todo el Perú; costo y plazo se coordinan por WhatsApp.",
    "## Productos",
    ...products.map((p) =>
      [
        `- ${p.name} (/tienda/${p.id})${p.available ? "" : " [no disponible por ahora]"}`,
        p.description,
        p.features,
        p.options.length ? `Molienda: ${p.options.map((o) => grindLabel[o as keyof typeof grindLabel] ?? o).join(" o ")}.` : null,
        p.origin ? `Origen: ${p.origin}.` : null,
        p.lot?.score ? `Puntaje del lote ${p.lot.code}: ${p.lot.score}.` : null,
        `Tamaños: ${p.presentations.map(size).join("; ") || "por confirmar"}.`,
      ]
        .filter(Boolean)
        .join(" "),
    ),
    "## Artículos publicados",
    ...articles.map((a) => `### ${a.title} (/cultura/${a.id}) · ${categoryLabels[a.category].label}\n${a.summary}\n${a.body.replace(/^## /gm, "")}`),
  ].join("\n");
}

/** Sends one message to the workflow. Throws when it does not answer. */
export async function askAssistant(session: string, message: string): Promise<string> {
  const s = settings();
  if (!s) throw new Error("chat sin configurar");
  const res = await fetch(s.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${s.key}` },
    body: JSON.stringify({ sesion: session, mensaje: message, contexto: await shopContext() }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`n8n respondió ${res.status}`);
  const answer = ((await res.json()) as { respuesta?: unknown }).respuesta;
  if (typeof answer !== "string" || !answer.trim()) throw new Error("n8n no envió respuesta");
  return answer.trim();
}

// Cost guard, in memory (one server process): per visitor and for everyone.
const WINDOW_MS = 10 * 60_000;
const PER_VISITOR = 20;
const FOR_ALL = 300;
const recent = new Map<string, number[]>();

export function allowMessage(visitor: string, now = Date.now()): boolean {
  let total = 0;
  for (const [k, times] of recent) {
    const live = times.filter((t) => now - t < WINDOW_MS);
    if (live.length) recent.set(k, live);
    else recent.delete(k);
    total += live.length;
  }
  const mine = recent.get(visitor) ?? [];
  if (mine.length >= PER_VISITOR || total >= FOR_ALL) return false;
  recent.set(visitor, [...mine, now]);
  return true;
}
