import "server-only";

import { inArray } from "drizzle-orm";
import { connection } from "next/server";
import { legalDefaults, type LegalId } from "@/data/legal";
import { getDb, schema } from "@/db";

// Texts and photos of the site that the panel edits (menu "Web"), kept in the
// settings table. Without a saved value the starting one applies. Components
// that read them need a <Suspense> around them.

async function read<K extends string>(keys: readonly K[]): Promise<Partial<Record<K, string>>> {
  await connection();
  const db = await getDb();
  const rows = await db.select().from(schema.settings).where(inArray(schema.settings.key, [...keys]));
  return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Partial<Record<K, string>>;
}

async function write(values: Record<string, string>) {
  const db = await getDb();
  await db.transaction(async (tx) => {
    for (const [key, value] of Object.entries(values))
      await tx.insert(schema.settings).values({ key, value }).onConflictDoUpdate({ target: schema.settings.key, set: { value } });
  });
}

// ── Home cover ────────────────────────────────────────────────────────────

export const HOME_DEFAULTS = {
  title: "Tradición que inspira, calidad que se disfruta",
  text: "Café y Cacao José Antonio, el sabor auténtico del Perú en cada taza y en cada bocado.",
  photo: "/img/stock/hero-cerezas-cafe.jpg",
};

export async function getHome() {
  const s = await read(["portada_lema", "portada_frase", "portada_foto"] as const);
  return {
    title: s.portada_lema || HOME_DEFAULTS.title,
    text: s.portada_frase || HOME_DEFAULTS.text,
    photo: s.portada_foto || HOME_DEFAULTS.photo,
    ownPhoto: !!s.portada_foto,
  };
}

export const saveHomeText = (title: string, text: string) => write({ portada_lema: title, portada_frase: text });
export const saveHomePhoto = (url: string) => write({ portada_foto: url });

// ── Temporary notice ──────────────────────────────────────────────────────

export async function getNotice() {
  const s = await read(["aviso_texto", "aviso_activo", "aviso_hasta"] as const);
  const until = s.aviso_hasta ?? "";
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date()); // 2026-12-13
  const text = s.aviso_texto ?? "";
  const on = s.aviso_activo === "1";
  const expired = !!until && until < today;
  return { text, on, until, expired, visible: on && !!text && !expired };
}

export const saveNotice = (n: { text: string; on: boolean; until: string }) =>
  write({ aviso_texto: n.text, aviso_activo: n.on ? "1" : "0", aviso_hasta: n.until });

// ── Legal pages ───────────────────────────────────────────────────────────

export async function getLegal(id: LegalId) {
  const s = await read([`legal_${id}`, `legal_${id}_fecha`, `legal_${id}_aprobado`] as const);
  return {
    body: s[`legal_${id}`] || legalDefaults[id],
    updated: s[`legal_${id}_fecha`] || "04/12/2026",
    approved: s[`legal_${id}_aprobado`] === "1",
  };
}

export function saveLegal(id: LegalId, body: string, approved: boolean) {
  const date = new Intl.DateTimeFormat("es-PE", { timeZone: "America/Lima", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());
  return write({ [`legal_${id}`]: body, [`legal_${id}_fecha`]: date, [`legal_${id}_aprobado`]: approved ? "1" : "0" });
}
