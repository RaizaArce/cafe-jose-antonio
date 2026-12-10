import "server-only";

import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { asc, count, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { staffUsers } from "@/db/schema";

// Panel accounts: the superuser (the engineer) creates admins and sellers.

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export type Role = (typeof staffUsers.$inferSelect)["role"];
export type Staff = Pick<typeof staffUsers.$inferSelect, "id" | "username" | "name" | "role" | "sessionVersion" | "canVerifyPayments">;

export const ROLE_LABEL: Record<Role, string> = {
  super: "Superusuario",
  admin: "Administrador",
  vendedor: "Vendedor",
};

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const key = await scrypt(pw, salt, 64);
  return `scrypt$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

async function verifyPassword(pw: string, stored: string) {
  const [, salt, key] = stored.split("$");
  if (!salt || !key) return false;
  const expected = Buffer.from(key, "base64url");
  const got = await scrypt(pw, Buffer.from(salt, "base64url"), expected.length);
  return timingSafeEqual(got, expected);
}

// A fixed hash so unknown users cost the same time as wrong passwords.
let dummy: Promise<string> | undefined;

export const normalizeUsername = (u: string) => u.trim().toLowerCase();

/**
 * Checks username and password. While no account exists, the first login with
 * ADMIN_PASSWORD creates the superuser with the username typed.
 */
export async function checkLogin(username: string, password: string): Promise<Staff | null> {
  const db = await getDb();
  const uname = normalizeUsername(username);
  if (!uname || !password) return null;

  const [{ n }] = await db.select({ n: count() }).from(staffUsers);
  if (n === 0) {
    const bootstrap = process.env.ADMIN_PASSWORD;
    if (!bootstrap || password !== bootstrap || !/^[a-z0-9._-]{3,30}$/.test(uname)) return null;
    const [u] = await db
      .insert(staffUsers)
      .values({ username: uname, name: "Superusuario", role: "super", passwordHash: await hashPassword(password), lastLoginAt: new Date() })
      .returning();
    return u;
  }

  const [u] = await db.select().from(staffUsers).where(eq(staffUsers.username, uname));
  if (!u) {
    dummy ??= hashPassword("x");
    await verifyPassword(password, await dummy);
    return null;
  }
  if (!u.active || !(await verifyPassword(password, u.passwordHash))) return null;
  await db.update(staffUsers).set({ lastLoginAt: new Date() }).where(eq(staffUsers.id, u.id));
  return u;
}

export async function findActiveStaff(id: string): Promise<Staff | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const db = await getDb();
  const [u] = await db
    .select({ id: staffUsers.id, username: staffUsers.username, name: staffUsers.name, role: staffUsers.role, sessionVersion: staffUsers.sessionVersion, canVerifyPayments: staffUsers.canVerifyPayments })
    .from(staffUsers)
    .where(sql`${staffUsers.id} = ${id} and ${staffUsers.active}`);
  return u ?? null;
}

export async function listStaff() {
  const db = await getDb();
  return db.select().from(staffUsers).orderBy(asc(staffUsers.createdAt));
}

export async function createStaff(v: { username: string; name: string; role: Role; password: string }) {
  const db = await getDb();
  const uname = normalizeUsername(v.username);
  const [exists] = await db.select({ id: staffUsers.id }).from(staffUsers).where(eq(staffUsers.username, uname));
  if (exists) return { error: "Ese usuario ya existe." };
  await db.insert(staffUsers).values({ username: uname, name: v.name.trim(), role: v.role, passwordHash: await hashPassword(v.password) });
  return {};
}

export async function updateStaff(id: string, v: { name: string; role: Role; active: boolean; canVerifyPayments: boolean }) {
  const db = await getDb();
  const [old] = await db.select().from(staffUsers).where(eq(staffUsers.id, id));
  if (!old) return;
  // A new role or a deactivation applies at once: older sessions stop working.
  const bump = old.role !== v.role || old.active !== v.active;
  await db
    .update(staffUsers)
    .set({ name: v.name.trim(), role: v.role, active: v.active, canVerifyPayments: v.canVerifyPayments, ...(bump && { sessionVersion: sql`${staffUsers.sessionVersion} + 1` }) })
    .where(eq(staffUsers.id, id));
}

/** Also signs the user out everywhere else. */
export async function setPassword(id: string, password: string) {
  const db = await getDb();
  await db
    .update(staffUsers)
    .set({ passwordHash: await hashPassword(password), sessionVersion: sql`${staffUsers.sessionVersion} + 1` })
    .where(eq(staffUsers.id, id));
}

export async function passwordIsCorrect(id: string, password: string) {
  const db = await getDb();
  const [u] = await db.select({ h: staffUsers.passwordHash }).from(staffUsers).where(eq(staffUsers.id, id));
  return !!u && (await verifyPassword(password, u.h));
}

/** Active superusers other than `id`: the last one cannot be demoted or disabled. */
export async function otherActiveSupers(id: string) {
  const db = await getDb();
  const [{ n }] = await db
    .select({ n: count() })
    .from(staffUsers)
    .where(sql`${staffUsers.role} = 'super' and ${staffUsers.active} and ${staffUsers.id} <> ${id}`);
  return n;
}
