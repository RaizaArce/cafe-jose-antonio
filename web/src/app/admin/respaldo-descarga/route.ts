import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { currentStaff } from "@/lib/admin-auth";
import { backupPath } from "@/lib/backups";

// Superuser only: download one file of a backup.
export async function GET(req: Request) {
  const me = await currentStaff();
  if (!me || me.role !== "super") return new Response("No autorizado", { status: 403 });
  const u = new URL(req.url);
  const folder = u.searchParams.get("d") ?? "";
  const file = u.searchParams.get("f") ?? "";
  const p = backupPath(folder, file);
  if (!p) return new Response("No encontrado", { status: 404 });
  try {
    const s = await stat(/* turbopackIgnore: true */ p);
    const body = Readable.toWeb(createReadStream(/* turbopackIgnore: true */ p)) as ReadableStream;
    return new Response(body, {
      headers: {
        "content-type": "application/octet-stream",
        "content-length": String(s.size),
        "content-disposition": `attachment; filename="cafe-${folder}-${file}"`,
        "cache-control": "no-store",
      },
    });
  } catch {
    return new Response("No encontrado", { status: 404 });
  }
}
