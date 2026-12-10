import "server-only";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";

// Backups made by scripts/respaldo.sh (daily on the VPS): one folder per run,
// named 2026-12-10_0300, with base.dump, fotos.tar.gz, comprobantes.tar.gz.

export const BACKUP_FILES = ["base.dump", "fotos.tar.gz", "comprobantes.tar.gz"] as const;

export function backupDir(): string | null {
  return process.env.BACKUP_DIR || null;
}

export async function listBackups() {
  const dir = backupDir();
  if (!dir) return null;
  let names: string[] = [];
  try {
    names = (await readdir(/* turbopackIgnore: true */ dir)).filter((n) => /^\d{4}-\d{2}-\d{2}_\d{4}$/.test(n));
  } catch {
    return [];
  }
  names.sort().reverse();
  return Promise.all(
    names.map(async (name) => {
      const files = [];
      for (const f of BACKUP_FILES) {
        try {
          const s = await stat(/* turbopackIgnore: true */ path.join(/* turbopackIgnore: true */ dir, name, f));
          files.push({ name: f, bytes: s.size });
        } catch {}
      }
      return { name, files };
    }),
  );
}

/** Absolute path of a backup file, or null if the name is not a valid one. */
export function backupPath(folder: string, file: string): string | null {
  const dir = backupDir();
  if (!dir || !/^\d{4}-\d{2}-\d{2}_\d{4}$/.test(folder) || !(BACKUP_FILES as readonly string[]).includes(file)) return null;
  return path.join(/* turbopackIgnore: true */ dir, folder, file);
}
