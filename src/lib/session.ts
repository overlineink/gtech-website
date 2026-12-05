import 'server-only';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const CUSTOMER_COOKIE = 'gt_session';
const ADMIN_COOKIE = 'gt_admin';

function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET em falta ou demasiado curto (mín. 32 caracteres).');
  return new TextEncoder().encode(secret);
}

type CustomerSession = { kind: 'customer'; customerId: number };
type AdminSession = { kind: 'admin'; adminId: number; email: string };

async function sign(payload: CustomerSession | AdminSession, maxAgeSec: number) {
  return new SignJWT(payload).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime(`${maxAgeSec}s`).sign(key());
}

async function read<T>(name: string, kind: string): Promise<T | null> {
  const token = (await cookies()).get(name)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ['HS256'] });
    return payload.kind === kind ? (payload as T) : null;
  } catch {
    return null;
  }
}

async function write(name: string, token: string, maxAge: number) {
  (await cookies()).set(name, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge });
}

export async function startCustomerSession(customerId: number) {
  const maxAge = 60 * 60 * 24 * 30;
  await write(CUSTOMER_COOKIE, await sign({ kind: 'customer', customerId }, maxAge), maxAge);
}
export async function getCustomerSession() {
  return read<CustomerSession>(CUSTOMER_COOKIE, 'customer');
}
export async function endCustomerSession() {
  (await cookies()).delete(CUSTOMER_COOKIE);
}

export async function startAdminSession(adminId: number, email: string) {
  const maxAge = 60 * 60 * 12;
  await write(ADMIN_COOKIE, await sign({ kind: 'admin', adminId, email }, maxAge), maxAge);
}
export async function getAdminSession() {
  return read<AdminSession>(ADMIN_COOKIE, 'admin');
}
export async function endAdminSession() {
  (await cookies()).delete(ADMIN_COOKIE);
}
