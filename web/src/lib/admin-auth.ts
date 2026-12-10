import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { cache } from "react";
import { findActiveStaff, type Role, type Staff } from "./staff";

// Panel access: one account per person (see lib/staff.ts) and a signed,
// http-only cookie holding the account id and its session version.

const COOKIE = "ja_admin";
const TTL_SECONDS = 60 * 60 * 12; // one working day
const REMEMBER_SECONDS = 60 * 60 * 24 * 30; // "Recordarme": 30 days

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("Falta SESSION_SECRET (32+ caracteres) en .env.local");
  return s;
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function startAdminSession(user: Staff, remember = false) {
  const ttl = remember ? REMEMBER_SECONDS : TTL_SECONDS;
  const exp = Math.floor(Date.now() / 1000) + ttl;
  const payload = `${user.id}.${user.sessionVersion}.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ttl,
  });
}

export async function endAdminSession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in account, or null. Deactivated users and old sessions are refused. */
export const currentStaff = cache(async (): Promise<Staff | null> => {
  await connection(); // the expiry check reads the clock: request time only
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const i = raw.lastIndexOf(".");
  if (i < 0) return null;
  const payload = raw.slice(0, i);
  if (!safeEqual(raw.slice(i + 1), sign(payload))) return null;
  const [id, version, exp] = payload.split(".");
  if (!(Number(exp) > Date.now() / 1000)) return null;
  const user = await findActiveStaff(id);
  return user && String(user.sessionVersion) === version ? user : null;
});

export const ADMIN_ROLES: Role[] = ["super", "admin"];

/** Catalogue, shipping and settings: administrators and the superuser. */
export async function isAdmin() {
  const u = await currentStaff();
  return !!u && ADMIN_ROLES.includes(u.role);
}

/** Call at the top of every admin page, action and route. */
export async function requireAdmin() {
  return requireStaff(ADMIN_ROLES);
}

/** Any signed-in account, or only the roles given. Returns the account. */
export async function requireStaff(roles?: Role[]): Promise<Staff> {
  const u = await currentStaff();
  if (!u) redirect("/admin/ingresar");
  if (roles && !roles.includes(u.role)) redirect(homeFor(u.role));
  return u;
}

/** Who may approve or reject payment vouchers. */
export function canVerify(u: Staff) {
  return ADMIN_ROLES.includes(u.role) || u.canVerifyPayments;
}

/** Signed-in staff allowed to review vouchers, or redirect. */
export async function requireVerifier(): Promise<Staff> {
  const u = await requireStaff();
  if (!canVerify(u)) redirect(homeFor(u.role));
  return u;
}

export function homeFor(role: Role) {
  return role === "vendedor" ? "/admin/ventas/nueva" : "/admin/inicio";
}

// Slows down password guessing: 5 failures per address per 10 minutes.
const attempts = new Map<string, { n: number; until: number }>();

export function loginBlocked(ip: string) {
  const a = attempts.get(ip);
  return !!a && a.n >= 5 && a.until > Date.now();
}

export function recordLoginFailure(ip: string) {
  const a = attempts.get(ip);
  const fresh = !a || a.until < Date.now();
  attempts.set(ip, { n: fresh ? 1 : a.n + 1, until: Date.now() + 10 * 60 * 1000 });
}

export function clearLoginFailures(ip: string) {
  attempts.delete(ip);
}
