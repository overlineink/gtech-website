import 'server-only';
import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db, schema as s } from '@/db';
import type { ChargeStatus } from './appypay';

/**
 * Aplica o resultado de uma cobrança. Só sai de "pending" uma vez (estados finais não mudam),
 * e só marca a fatura como paga se o montante confirmado coincidir com o da fatura.
 */
export async function settlePayment(paymentId: number, status: ChargeStatus, raw: unknown, confirmedAmountKz?: number | null) {
  if (status === 'pending') return;
  const [pay] = await db.select({ p: s.payments, amountKz: s.invoices.amountKz }).from(s.payments)
    .innerJoin(s.invoices, eq(s.invoices.id, s.payments.invoiceId)).where(eq(s.payments.id, paymentId)).limit(1);
  if (!pay) return;
  let final = status;
  if (status === 'success' && confirmedAmountKz != null && confirmedAmountKz !== pay.amountKz) {
    console.error(`Pagamento ${paymentId}: montante ${confirmedAmountKz} ≠ fatura ${pay.amountKz}`);
    final = 'failed';
  }
  const updated = await db.update(s.payments).set({ status: final, raw: raw as object, updatedAt: new Date() })
    .where(and(eq(s.payments.id, paymentId), eq(s.payments.status, 'pending'))).returning({ invoiceId: s.payments.invoiceId });
  if (updated.length && final === 'success') {
    await db.update(s.invoices).set({ status: 'paid', paidAt: new Date() })
      .where(and(eq(s.invoices.id, updated[0].invoiceId), eq(s.invoices.status, 'open')));
  }
  revalidatePath('/cliente');
}
