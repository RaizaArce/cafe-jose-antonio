import "server-only";

import { inArray } from "drizzle-orm";
import { connection } from "next/server";
import { cache } from "react";
import { business, dayNames, openingHours } from "@/data/site";
import { getDb, schema } from "@/db";

// The shop's own data (WhatsApp, address, opening hours, social links), edited
// in the panel: Ajustes → Configuración. Until something is saved there, the
// values of src/data/site.ts apply. Read on every visit, so a change shows at
// once; components that use it need a <Suspense> around them.

export type Hours = Record<number, [string, string][]>; // 1 = Monday … 7 = Sunday

export const SHOP_KEYS = ["negocio_whatsapp", "negocio_direccion", "negocio_horario", "negocio_facebook", "negocio_instagram", "negocio_tiktok"] as const;
export type ShopKey = (typeof SHOP_KEYS)[number];

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Saved hours, or null when the text is not a valid week. */
function parseHours(text: string | undefined): Hours | null {
  try {
    const raw = JSON.parse(text ?? "") as Record<string, unknown>;
    const week: Hours = {};
    for (let d = 1; d <= 7; d++) {
      const shifts = raw[d];
      if (!Array.isArray(shifts)) return null;
      for (const s of shifts) if (!Array.isArray(s) || s.length !== 2 || !s.every((t) => typeof t === "string" && TIME.test(t))) return null;
      week[d] = shifts as [string, string][];
    }
    return week;
  } catch {
    return null;
  }
}

/** Consecutive days with the same hours: [{ from: 1, to: 6, shifts }]. Closed days are left out. */
export function hoursGroups(hours: Hours) {
  const groups: { from: number; to: number; shifts: [string, string][] }[] = [];
  for (let d = 1; d <= 7; d++) {
    if (!hours[d].length) continue;
    const last = groups.at(-1);
    if (last && last.to === d - 1 && JSON.stringify(last.shifts) === JSON.stringify(hours[d])) last.to = d;
    else groups.push({ from: d, to: d, shifts: hours[d] });
  }
  return groups;
}

function hoursLines(hours: Hours) {
  return hoursGroups(hours).map(({ from, to, shifts }) => {
    const days = from === to ? dayNames[from] : `${dayNames[from]} ${to === from + 1 ? "y" : "a"} ${dayNames[to].toLowerCase()}`;
    return `${days}, ${shifts.map(([a, b]) => `${a}–${b}`).join(" y ")}`;
  });
}

export const getShop = cache(async () => {
  await connection();
  const db = await getDb();
  const rows = await db.select().from(schema.settings).where(inArray(schema.settings.key, [...SHOP_KEYS]));
  const saved = Object.fromEntries(rows.map((r) => [r.key, r.value])) as Partial<Record<ShopKey, string>>;

  const whatsapp = saved.negocio_whatsapp || business.whatsapp.slice(2); // nine digits, without 51
  const address = saved.negocio_direccion || business.address;
  const hours = parseHours(saved.negocio_horario) ?? openingHours;
  const place = encodeURIComponent(`${address}, Perú`);
  return {
    whatsapp: `51${whatsapp}`,
    phoneDisplay: whatsapp.replace(/(\d{3})(?=\d)/g, "$1 "),
    address,
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${place}`,
    mapsEmbed: `https://www.google.com/maps?q=${place}&output=embed`,
    hours,
    hoursLines: hoursLines(hours),
    // An emptied link hides that network from the footer.
    facebook: saved.negocio_facebook ?? business.facebook,
    instagram: saved.negocio_instagram ?? business.instagram,
    tiktok: saved.negocio_tiktok ?? business.tiktok,
  };
});

export type Shop = Awaited<ReturnType<typeof getShop>>;

export async function saveShop(values: Record<ShopKey, string>) {
  const db = await getDb();
  await db.transaction(async (tx) => {
    for (const key of SHOP_KEYS) {
      const value = values[key];
      await tx.insert(schema.settings).values({ key, value }).onConflictDoUpdate({ target: schema.settings.key, set: { value } });
    }
  });
}
