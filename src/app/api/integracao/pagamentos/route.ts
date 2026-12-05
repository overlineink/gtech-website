import { and, eq, gte } from 'drizzle-orm';
import { db, schema as s } from '@/db';
import { isAuthorized } from '@/lib/integration';

/**
 * Pagamentos confirmados pelo AppyPay, para o sistema interno emitir o recibo.
 * GET /api/integracao/pagamentos?desde=2026-12-01T00:00:00Z  (Authorization: Bearer INTEGRATION_API_KEY)
 */
export async function GET(req: Request) {
  if (!isAuthorized(req)) return Response.json({ error: 'não autorizado' }, { status: 401 });
  const since = new URL(req.url).searchParams.get('desde');
  const from = since ? new Date(since) : new Date(Date.now() - 7 * 86_400_000);
  if (Number.isNaN(from.getTime())) return Response.json({ error: 'parâmetro "desde" inválido' }, { status: 400 });
  const rows = await db.select({
    paymentId: s.payments.id, merchantRef: s.payments.merchantRef, providerRef: s.payments.providerRef, method: s.payments.method,
    confirmedAt: s.payments.updatedAt, invoiceNumber: s.invoices.number, amountKz: s.invoices.amountKz,
    customerCode: s.customers.code, customerPhone: s.customers.phone,
  }).from(s.payments)
    .innerJoin(s.invoices, eq(s.invoices.id, s.payments.invoiceId))
    .innerJoin(s.customers, eq(s.customers.id, s.invoices.customerId))
    .where(and(eq(s.payments.status, 'success'), gte(s.payments.updatedAt, from)));
  return Response.json({ payments: rows });
}
