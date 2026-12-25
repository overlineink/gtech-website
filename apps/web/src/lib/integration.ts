import 'server-only';
import { timingSafeEqual } from 'node:crypto';

/** Autenticação das rotas /api/integracao/* com `Authorization: Bearer <INTEGRATION_API_KEY>`. */
export function isAuthorized(req: Request) {
  const key = process.env.INTEGRATION_API_KEY;
  const got = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  if (!key || key.length < 24) return false;
  const a = Buffer.from(key), b = Buffer.from(got);
  return a.length === b.length && timingSafeEqual(a, b);
}
