import { eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db, schema as s } from '@/db';
import { normalizePhone } from '@/lib/format';
import { isAuthorized } from '@/lib/integration';
import { phoneSchema } from '@/lib/validation';

/**
 * Sincronização a partir do sistema interno de gestão da Gtech.
 * POST /api/integracao/sync  (Authorization: Bearer INTEGRATION_API_KEY)
 * {
 *   "customers": [{ "phone": "924000000", "name": "…", "email": "…", "zone": "cacuaco", "address": "…", "plan": "plus" }],
 *   "invoices":  [{ "number": "FT 2026/123", "customerPhone": "924000000", "period": "2026-12", "amountKz": 25000,
 *                   "dueDate": "2026-12-15", "status": "open" | "paid" | "cancelled", "paidAt": "2026-12-10T10:00:00Z" }]
 * }
 * Clientes são identificados pelo telemóvel; faturas pelo número. Pode ser chamado as vezes que quiser (idempotente).
 */
const body = z.object({
  customers: z.array(z.object({
    phone: phoneSchema, name: z.string().min(1), email: z.string().email().nullish(),
    zone: z.string().nullish(), address: z.string().nullish(), plan: z.string().nullish(),
  })).default([]),
  invoices: z.array(z.object({
    number: z.string().min(1), customerPhone: z.string(), period: z.string().regex(/^\d{4}-\d{2}$/),
    amountKz: z.number().int().nonnegative(), dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    status: z.enum(['open', 'paid', 'cancelled']), paidAt: z.string().datetime({ offset: true }).nullish(),
  })).default([]),
});

export async function POST(req: Request) {
  if (!isAuthorized(req)) return Response.json({ error: 'não autorizado' }, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'dados inválidos', issues: parsed.error.issues.slice(0, 20) }, { status: 400 });

  const [zones, plans] = await Promise.all([db.select().from(s.zones), db.select().from(s.plans)]);
  let customers = 0, invoices = 0;
  const skipped: string[] = [];

  for (const c of parsed.data.customers) {
    const values = {
      name: c.name, phone: c.phone, email: c.email ?? null, address: c.address ?? null,
      zoneId: zones.find((z) => z.slug === c.zone)?.id ?? null, planId: plans.find((p) => p.slug === c.plan)?.id ?? null,
    };
    await db.insert(s.customers).values(values).onConflictDoUpdate({ target: s.customers.phone, set: values });
    customers++;
  }

  for (const inv of parsed.data.invoices) {
    const [cust] = await db.select({ id: s.customers.id }).from(s.customers).where(eq(s.customers.phone, normalizePhone(inv.customerPhone))).limit(1);
    if (!cust) { skipped.push(inv.number); continue; }
    const values = {
      number: inv.number, customerId: cust.id, period: inv.period, amountKz: inv.amountKz, dueDate: inv.dueDate,
      status: inv.status, paidAt: inv.paidAt ? new Date(inv.paidAt) : inv.status === 'paid' ? new Date() : null,
    };
    // Uma fatura paga online nunca volta a "por pagar" por causa de uma sincronização atrasada.
    await db.insert(s.invoices).values(values).onConflictDoUpdate({
      target: s.invoices.number,
      set: {
        ...values,
        status: sql`CASE WHEN ${s.invoices.status} = 'paid' THEN 'paid'::invoice_status ELSE excluded.status END`,
        paidAt: sql`COALESCE(${s.invoices.paidAt}, excluded.paid_at)`,
      },
    });
    invoices++;
  }
  return Response.json({ customers, invoices, skipped });
}
