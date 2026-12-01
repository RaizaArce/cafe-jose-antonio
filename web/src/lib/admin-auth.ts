import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

// Prototype admin access: one shared password (ADMIN_PASSWORD) and a signed,
// http-only session cookie. Per-person staff accounts come with Supabase Auth.

const COOKIE = "ja_admin";
const TTL_SECONDS = 60 * 60 * 12; // one working day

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

export function passwordMatches(given: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new Error("Falta ADMIN_PASSWORD en .env.local");
  // Compare digests so the length of the password does not leak.
  return safeEqual(sign(`pw:${given}`), sign(`pw:${expected}`));
}

export async function startAdminSession() {
  const exp = Math.floor(Date.now() / 1000) + TTL_SECONDS;
  const payload = `admin.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TTL_SECONDS,
  });
}

export async function endAdminSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  await connection(); // the expiry check reads the clock: request time only
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const i = raw.lastIndexOf(".");
  const payload = raw.slice(0, i);
  if (i < 0 || !safeEqual(raw.slice(i + 1), sign(payload))) return false;
  const exp = Number(payload.split(".")[1]);
  return Number.isFinite(exp) && exp > Date.now() / 1000;
}

/** Call at the top of every admin page, action and route. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/ingresar");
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
