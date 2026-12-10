// Emergency access: creates a superuser, or gives an existing user a new
// password and the superuser role, and signs that user out everywhere.
//
//   npm run superusuario -- <usuario> "<contraseña nueva>"
//
// Uses DATABASE_URL (production) or, without it, the local PGlite database;
// with PGlite, stop the web server first (it allows one process at a time).
// See docs/despliegue.md.

import { randomBytes, scrypt as scryptCb } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb);

for (const f of [".env.local", ".env"]) if (existsSync(f)) process.loadEnvFile(f);

const [username, password] = process.argv.slice(2);
const uname = (username ?? "").trim().toLowerCase();
if (!/^[a-z0-9._-]{3,30}$/.test(uname) || !password || password.length < 8) {
  console.error('Uso: npm run superusuario -- <usuario> "<contraseña de 8+ caracteres>"');
  process.exit(1);
}

const salt = randomBytes(16);
const key = await scrypt(password, salt, 64);
const hash = `scrypt$${salt.toString("base64url")}$${key.toString("base64url")}`;

const sql = `
  insert into staff_users (username, name, role, password_hash, active)
  values ($1, 'Superusuario', 'super', $2, true)
  on conflict (username) do update
    set password_hash = excluded.password_hash, role = 'super', active = true,
        session_version = staff_users.session_version + 1
  returning (xmax = 0) as created`;

let created;
if (process.env.DATABASE_URL) {
  const { default: pg } = await import("pg");
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    created = (await client.query(sql, [uname, hash])).rows[0]?.created;
  } finally {
    await client.end();
  }
} else {
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.PGLITE_DIR ?? path.join(process.cwd(), ".data", "pglite");
  if (!existsSync(dir)) {
    console.error(`No hay base local en ${dir}. Inicia la web una vez o define DATABASE_URL.`);
    process.exit(1);
  }
  const db = new PGlite(dir);
  try {
    created = (await db.query(sql, [uname, hash])).rows[0]?.created;
  } finally {
    await db.close();
  }
}

console.log(created ? `Superusuario «${uname}» creado.` : `Listo: «${uname}» es superusuario con la contraseña nueva. Sus sesiones abiertas se cerraron.`);
