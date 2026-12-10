import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Payment vouchers (Yape/Plin screenshots) live outside /public, in
// web/.data/comprobantes, and are only served to a signed-in admin.

// VOUCHERS_DIR on the server: private, and included in the backups.
const DIR = process.env.VOUCHERS_DIR ?? path.join(process.cwd(), ".data", "comprobantes");
export const MAX_VOUCHER_BYTES = 8 * 1024 * 1024;

const types = [
  { ext: "jpg", mime: "image/jpeg", magic: [0xff, 0xd8, 0xff] },
  { ext: "png", mime: "image/png", magic: [0x89, 0x50, 0x4e, 0x47] },
  { ext: "webp", mime: "image/webp", magic: [0x52, 0x49, 0x46, 0x46] }, // RIFF, checked with WEBP below
] as const;

function sniff(bytes: Uint8Array) {
  return types.find((t) => {
    if (!t.magic.every((b, i) => bytes[i] === b)) return false;
    if (t.ext === "webp") return String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
    return true;
  });
}

/** Saves an image and returns its stored file name, or an error message for the customer. */
export async function saveVoucher(file: File): Promise<{ file: string } | { error: string }> {
  if (file.size === 0) return { error: "Adjunta la captura de tu pago." };
  if (file.size > MAX_VOUCHER_BYTES) return { error: "La imagen pesa más de 8 MB. Prueba con otra captura." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type) return { error: "El comprobante debe ser una imagen (JPG, PNG o WebP)." };
  const name = `${randomUUID()}.${type.ext}`;
  await mkdir(/* turbopackIgnore: true */ DIR, { recursive: true });
  await writeFile(path.join(/* turbopackIgnore: true */ DIR, name), bytes);
  return { file: name };
}

export async function readVoucher(name: string): Promise<{ bytes: Buffer; mime: string } | null> {
  // Only names this module produced: uuid + known extension, no path parts.
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(name)) return null;
  try {
    const bytes = await readFile(path.join(/* turbopackIgnore: true */ DIR, name));
    const type = types.find((t) => name.endsWith(`.${t.ext}`))!;
    return { bytes, mime: type.mime };
  } catch {
    return null;
  }
}
