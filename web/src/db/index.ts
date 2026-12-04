import "server-only";

import { mkdir } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { connection } from "next/server";
import * as schema from "./schema";
import { seedIfEmpty } from "./seed";

// PGlite is Postgres compiled to WebAssembly, stored in web/.data/pglite.
// It allows one process at a time, so only the Next server opens it. Kept on
// globalThis so hot reloads in dev reuse the same instance.

type Db = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as { __jaDb?: Promise<Db> };

// PGLITE_DIR lets tests run against a copy of the database.
const DATA_DIR = process.env.PGLITE_DIR ?? path.join(process.cwd(), ".data", "pglite");
const MIGRATIONS_DIR = path.join(process.cwd(), "drizzle");

async function open(): Promise<Db> {
  await mkdir(DATA_DIR, { recursive: true }); // PGlite creates only the last folder
  const client = new PGlite(DATA_DIR);
  const db = drizzle({ client, schema });
  await migrate(db, { migrationsFolder: MIGRATIONS_DIR });
  await seedIfEmpty(db);
  return db;
}

/** Request-time database handle. Never runs during prerender. */
export async function getDb(): Promise<Db> {
  await connection();
  globalForDb.__jaDb ??= open().catch((err) => {
    globalForDb.__jaDb = undefined;
    throw err;
  });
  return globalForDb.__jaDb;
}

export { schema };
