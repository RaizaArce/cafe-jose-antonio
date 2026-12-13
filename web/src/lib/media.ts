import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// Product photos uploaded from the panel. Kept outside `public/` so a deploy
// never wipes them: set UPLOADS_DIR on the server (back it up with the DB).
// Change only this file to move photos to another storage.

const DIR = process.env.UPLOADS_DIR ?? path.join(process.cwd(), ".data", "uploads");
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const FILE_RE = /^[0-9a-f-]{36}\.webp$/;

export const mediaUrl = (file: string) => `/media/${file}`;

/** Resizes to at most `maxSide` px, converts to WebP and stores it. Returns the file name. */
export async function saveProductPhoto(upload: File, maxSide = 1600): Promise<string> {
  if (upload.size > MAX_UPLOAD_BYTES) throw new Error("La foto pesa más de 8 MB.");
  const input = Buffer.from(await upload.arrayBuffer());
  const out = await sharp(input, { failOn: "error" })
    .rotate() // honour the phone's orientation
    .resize({ width: maxSide, height: maxSide, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer();
  await mkdir(/* turbopackIgnore: true */ DIR, { recursive: true });
  const file = `${randomUUID()}.webp`;
  await writeFile(path.join(/* turbopackIgnore: true */ DIR, file), out);
  return file;
}

export async function readMedia(file: string) {
  if (!FILE_RE.test(file)) return null;
  try {
    return await readFile(path.join(/* turbopackIgnore: true */ DIR, file));
  } catch {
    return null;
  }
}

export async function deleteMedia(file: string) {
  if (!FILE_RE.test(file)) return;
  await unlink(path.join(/* turbopackIgnore: true */ DIR, file)).catch(() => {});
}
