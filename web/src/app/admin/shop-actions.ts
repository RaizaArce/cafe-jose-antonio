"use server";

import { refresh } from "next/cache";
import { ADMIN_ROLES, requireStaff } from "@/lib/admin-auth";
import { saveShop } from "@/lib/shop";

export type ShopState = { error?: string; saved?: boolean };

const DAYS = ["", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const NETWORKS = { facebook: /(^|\.)facebook\.com$/, instagram: /(^|\.)instagram\.com$/, tiktok: /(^|\.)tiktok\.com$/ } as const;

export async function saveShopData(_prev: ShopState, form: FormData): Promise<ShopState> {
  await requireStaff(ADMIN_ROLES);
  const get = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);

  const phone = get("whatsapp", 30).replace(/\D/g, "").replace(/^51(?=9\d{8}$)/, "");
  if (!/^9\d{8}$/.test(phone)) return { error: "El WhatsApp debe tener 9 dígitos y empezar con 9." };
  const address = get("direccion", 160);
  if (address.length < 8) return { error: "Escribe la dirección completa de la tienda." };

  const hours: Record<number, [string, string][]> = {};
  for (let d = 1; d <= 7; d++) {
    hours[d] = [];
    for (const shift of [1, 2]) {
      const from = get(`h${d}_${shift}_de`, 5);
      const to = get(`h${d}_${shift}_a`, 5);
      if (!from && !to) continue;
      if (!TIME.test(from) || !TIME.test(to)) return { error: `Completa las dos horas del ${DAYS[d]}, o deja ambas vacías.` };
      if (from >= to) return { error: `El ${DAYS[d]}: la hora de cierre debe ser después de la de apertura.` };
      const before = hours[d].at(-1);
      if (before && from < before[1]) return { error: `El ${DAYS[d]}: el segundo turno debe empezar después del primero.` };
      hours[d].push([from, to]);
    }
  }
  if (!Object.values(hours).some((h) => h.length)) return { error: "Pon el horario de al menos un día." };

  const links = { facebook: "", instagram: "", tiktok: "" };
  for (const name of ["facebook", "instagram", "tiktok"] as const) {
    const text = get(name, 200);
    if (!text) continue;
    let url: URL | null = null;
    try {
      url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    } catch {}
    if (!url || !NETWORKS[name].test(url.hostname)) return { error: `El enlace de ${name === "tiktok" ? "TikTok" : name[0].toUpperCase() + name.slice(1)} no es válido. Cópialo desde la página de la red social.` };
    url.protocol = "https:";
    links[name] = url.href;
  }

  await saveShop({
    negocio_whatsapp: phone,
    negocio_direccion: address,
    negocio_horario: JSON.stringify(hours),
    negocio_facebook: links.facebook,
    negocio_instagram: links.instagram,
    negocio_tiktok: links.tiktok,
  });
  refresh();
  return { saved: true };
}
