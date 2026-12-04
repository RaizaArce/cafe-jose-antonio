import "server-only";

import { createHash } from "node:crypto";
import { and, desc, eq, gt, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

const { messages } = schema;

export const MAX_PER_HOUR = 3;

// The IP is never stored as-is: only a salted hash, to count recent messages.
export function hashIp(ip: string) {
  return createHash("sha256").update(`jose-antonio:${ip}`).digest("hex").slice(0, 32);
}

export async function recentFrom(ipHash: string) {
  const db = await getDb();
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(messages)
    .where(and(eq(messages.ipHash, ipHash), gt(messages.createdAt, sql`now() - interval '1 hour'`)));
  return row?.n ?? 0;
}

export async function saveMessage(m: { name: string; contact: string; subject: string | null; body: string; ipHash: string }) {
  const db = await getDb();
  await db.insert(messages).values(m);
}

export async function listMessages() {
  const db = await getDb();
  return db.select().from(messages).orderBy(desc(messages.createdAt)).limit(200);
}

export async function markRead(id: string, read: boolean) {
  const db = await getDb();
  await db.update(messages).set({ read }).where(eq(messages.id, id));
}
