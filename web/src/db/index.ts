import "server-only";

import { mkdir } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { connection } from "next/server";
import * as schema from "./schema";
import { seedIfEmpty } from "./seed";

// Production: a real PostgreSQL server (cPanel), set DATABASE_URL.
// Development without it: PGlite, Postgres compiled to WebAssembly, stored in
// web/.data/pglite; it allows one process at a time, so only the Next server
// opens it. Kept on globalThis so hot reloads in dev reuse the same instance.

type Db = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as { __jaDb?: Promise<Db> };

// PGLITE_DIR lets tests run against a copy of the database.
const DATA_DIR = process.env.PGLITE_DIR ?? path.join(process.cwd(), ".data", "pglite");
const MIGRATIONS_DIR = path.join(process.cwd(), "drizzle");

async function openPostgres(url: string): Promise<Db> {
  const pool = new Pool({ connectionString: url, max: Number(process.env.PG_POOL_MAX) || 5 });
  const pg = drizzlePg({ client: pool, schema });
  await migratePg(pg, { migrationsFolder: MIGRATIONS_DIR });
  // Same SQL dialect and query API; only the driver differs.
  const db = pg as unknown as Db;
  await seedIfEmpty(db);
  return db;
}

async function open(): Promise<Db> {
  if (process.env.DATABASE_URL) return openPostgres(process.env.DATABASE_URL);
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
