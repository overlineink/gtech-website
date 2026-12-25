import { eq, or } from 'drizzle-orm';
import { db, schema as s } from '@/db';
import { parseWebhook } from '@/lib/appypay';
import { settlePayment } from '@/lib/billing';

/** Notificação do AppyPay quando uma cobrança muda de estado. Registar este URL no portal do AppyPay. */
export async function POST(req: Request) {
  const body = await req.text();
  const event = parseWebhook(body, req.headers.get('x-appypay-signature'));
  if (!event) return new Response('assinatura inválida', { status: 401 });

  const [pay] = await db.select({ id: s.payments.id }).from(s.payments)
    .where(or(eq(s.payments.merchantRef, event.merchantRef), eq(s.payments.providerRef, event.providerRef))).limit(1);
  // Pagamento desconhecido ou já num estado final: confirmar receção para não haver repetições.
  if (pay) await settlePayment(pay.id, event.status, event.raw, event.amountKz);
  return new Response('ok', { status: 200 });
}
