import 'server-only';
import { sql } from 'drizzle-orm';
import { headers } from 'next/headers';
import { db, schema as s } from '@/db';

/** Incrementa atomicamente o contador `key` e indica se ainda está dentro do limite. */
export async function hit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const reset = new Date(Date.now() + windowMs);
  const [row] = await db.insert(s.rateLimits).values({ key, count: 1, resetAt: reset })
    .onConflictDoUpdate({
      target: s.rateLimits.key,
      set: {
        count: sql`CASE WHEN ${s.rateLimits.resetAt} < now() THEN 1 ELSE ${s.rateLimits.count} + 1 END`,
        resetAt: sql`CASE WHEN ${s.rateLimits.resetAt} < now() THEN ${reset.toISOString()}::timestamptz ELSE ${s.rateLimits.resetAt} END`,
      },
    }).returning({ count: s.rateLimits.count });
  return row.count <= limit;
}

/** IP do cliente (atrás de proxy/CDN). */
export async function clientIp() {
  const h = await headers();
  return h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0].trim() ?? 'desconhecido';
}

const MIN = 60_000;
export const LIMITS = {
  otpPhone: [3, 10 * MIN], otpIp: [10, 10 * MIN], otpVerifyIp: [20, 10 * MIN],
  ticketIp: [5, 60 * MIN], ticketPhone: [5, 60 * MIN], lookupIp: [30, 60 * MIN],
  installIp: [5, 60 * MIN], alertIp: [10, 60 * MIN], adminIp: [20, 15 * MIN], adminEmail: [5, 15 * MIN],
} as const satisfies Record<string, readonly [number, number]>;

export async function allowed(name: keyof typeof LIMITS, id: string) {
  const [limit, win] = LIMITS[name];
  return hit(`${name}:${id}`, limit, win);
}

export const TOO_MANY = 'Fez demasiados pedidos seguidos. Aguarde alguns minutos e tente de novo.';
