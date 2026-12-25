import 'server-only';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { and, desc, eq, gt, isNull, lt, sql } from 'drizzle-orm';
import { db, schema as s } from '@/db';
import { sendSms } from './sms';

const TTL_MS = 5 * 60_000;
const MAX_ATTEMPTS = 5;

function hash(phone: string, code: string) {
  return createHmac('sha256', process.env.SESSION_SECRET!).update(`${phone}:${code}`).digest('hex');
}

/** Cria e envia um código. Os limites de pedidos são aplicados antes, por quem chama. */
export async function requestOtp(phone: string): Promise<void> {
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  // Invalida códigos anteriores ainda ativos deste número
  await db.update(s.otpCodes).set({ consumedAt: new Date() }).where(and(eq(s.otpCodes.phone, phone), isNull(s.otpCodes.consumedAt)));
  await db.insert(s.otpCodes).values({ phone, codeHash: hash(phone, code), expiresAt: new Date(Date.now() + TTL_MS) });
  // Envio em segundo plano: o tempo de resposta não revela se o número é cliente
  void sendSms(phone, `G Tecnologia: o seu código de acesso é ${code}. Válido 5 minutos. Não o partilhe.`).catch((e) => console.error('SMS OTP', e));
}

/** Verificação atómica: a tentativa é contada antes de comparar, por isso pedidos em paralelo não contornam o limite. */
export async function verifyOtp(phone: string, code: string): Promise<boolean> {
  const [latest] = await db.select({ id: s.otpCodes.id }).from(s.otpCodes)
    .where(and(eq(s.otpCodes.phone, phone), isNull(s.otpCodes.consumedAt), gt(s.otpCodes.expiresAt, new Date())))
    .orderBy(desc(s.otpCodes.createdAt)).limit(1);
  if (!latest) return false;
  const [row] = await db.update(s.otpCodes).set({ attempts: sql`${s.otpCodes.attempts} + 1` })
    .where(and(eq(s.otpCodes.id, latest.id), isNull(s.otpCodes.consumedAt), lt(s.otpCodes.attempts, MAX_ATTEMPTS)))
    .returning();
  if (!row) return false;
  const a = Buffer.from(row.codeHash, 'hex');
  const b = Buffer.from(hash(phone, code.replace(/\D/g, '')), 'hex');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  const consumed = await db.update(s.otpCodes).set({ consumedAt: new Date() })
    .where(and(eq(s.otpCodes.id, row.id), isNull(s.otpCodes.consumedAt))).returning({ id: s.otpCodes.id });
  return consumed.length === 1;
}
