'use server';

import { and, eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db, schema as s } from '@/db';
import { createCharge, getCharge } from '@/lib/appypay';
import { settlePayment } from '@/lib/billing';
import { maskPhone } from '@/lib/format';
import { requestOtp, verifyOtp } from '@/lib/otp';
import { TOO_MANY, allowed, clientIp } from '@/lib/rate-limit';
import { endCustomerSession, getCustomerSession, startCustomerSession } from '@/lib/session';
import { phoneSchema, str, toFieldErrors, type FormState } from '@/lib/validation';

export type LoginState = FormState<{ phone: string; masked: string }> & { step: 'phone' | 'code' };

export async function loginAction(prev: LoginState, fd: FormData): Promise<LoginState> {
  const intent = str(fd, 'intent');
  if (intent === 'change') return { ok: false, step: 'phone' };
  const ip = await clientIp();

  if (prev.step === 'phone' || intent === 'resend') {
    const parsed = phoneSchema.safeParse(intent === 'resend' ? prev.data?.phone ?? '' : str(fd, 'phone'));
    if (!parsed.success) return { ok: false, step: 'phone', errors: { phone: parsed.error.issues[0].message } };
    const phone = parsed.data;
    // Limites aplicados antes de saber se é cliente: a resposta é igual para todos os números.
    if (!(await allowed('otpIp', ip)) || !(await allowed('otpPhone', phone))) return { ok: false, step: 'phone', errors: { phone: TOO_MANY } };
    const [customer] = await db.select({ id: s.customers.id }).from(s.customers).where(eq(s.customers.phone, phone)).limit(1);
    if (customer) await requestOtp(phone);
    return { ok: true, step: 'code', data: { phone, masked: maskPhone(phone) }, message: intent === 'resend' ? 'Enviámos um novo código.' : undefined };
  }

  if (!(await allowed('otpVerifyIp', ip))) return { ...prev, ok: false, errors: { code: TOO_MANY }, message: undefined };
  const phone = prev.data?.phone ?? '';
  const code = str(fd, 'code').replace(/\D/g, '');
  if (code.length !== 6) return { ...prev, ok: false, errors: { code: 'O código tem 6 dígitos.' }, message: undefined };
  const valid = await verifyOtp(phone, code);
  const [customer] = valid ? await db.select({ id: s.customers.id }).from(s.customers).where(eq(s.customers.phone, phone)).limit(1) : [];
  if (!valid || !customer) return { ...prev, ok: false, errors: { code: 'Código inválido ou expirado. Peça um novo código.' }, message: undefined };
  await startCustomerSession(customer.id);
  redirect('/cliente');
}

export async function logoutAction() {
  await endCustomerSession();
  redirect('/cliente');
}

async function requireCustomer() {
  const session = await getCustomerSession();
  if (!session) throw new Error('Sessão expirada. Entre de novo.');
  return session.customerId;
}

export type PayState = FormState<{ paymentId: number; method: 'mcx' | 'reference'; status: string; entity?: string; reference?: string }>;
const PENDING_TTL_MS = 15 * 60_000;

export async function startPayment(_: PayState, fd: FormData): Promise<PayState> {
  const customerId = await requireCustomer();
  const parsed = z.object({ invoiceId: z.coerce.number().int().positive(), method: z.enum(['mcx', 'reference']), phone: z.string() })
    .safeParse({ invoiceId: str(fd, 'invoiceId'), method: str(fd, 'method'), phone: str(fd, 'phone') });
  if (!parsed.success) return { ok: false, errors: toFieldErrors(parsed.error) };
  const { invoiceId, method } = parsed.data;

  let phone: string | undefined;
  if (method === 'mcx') {
    const p = phoneSchema.safeParse(parsed.data.phone);
    if (!p.success) return { ok: false, errors: { phone: p.error.issues[0].message } };
    phone = p.data;
  }

  const [inv] = await db.select().from(s.invoices).where(and(eq(s.invoices.id, invoiceId), eq(s.invoices.customerId, customerId))).limit(1);
  if (!inv) return { ok: false, message: 'Fatura não encontrada.' };
  if (inv.status !== 'open') return { ok: false, message: 'Esta fatura já não está por pagar.' };

  // Um único pagamento pendente por fatura: reaproveita o existente; expira os antigos.
  const [pending] = await db.select().from(s.payments).where(and(eq(s.payments.invoiceId, inv.id), eq(s.payments.status, 'pending'))).limit(1);
  if (pending) {
    if (Date.now() - pending.createdAt.getTime() < PENDING_TTL_MS) {
      return { ok: true, data: { paymentId: pending.id, method: pending.method, status: 'pending', entity: pending.referenceEntity ?? undefined, reference: pending.referenceNumber ?? undefined } };
    }
    await settlePayment(pending.id, 'expired', pending.raw);
  }

  const merchantRef = `GT${inv.id}T${Date.now().toString(36).toUpperCase()}`;
  let row;
  try {
    // A reserva vem primeiro: o índice único impede dois pagamentos pendentes em paralelo.
    [row] = await db.insert(s.payments).values({ invoiceId: inv.id, method, merchantRef, phone: phone ?? null }).returning();
  } catch {
    return { ok: false, message: 'Já existe um pagamento em curso para esta fatura. Aguarde um momento.' };
  }
  try {
    const charge = await createCharge({ merchantRef, amountKz: inv.amountKz, description: `Fatura ${inv.number}`, method, phone });
    await db.update(s.payments).set({
      providerRef: charge.providerRef, referenceEntity: charge.reference?.entity ?? null, referenceNumber: charge.reference?.number ?? null,
      raw: charge.raw as object, updatedAt: new Date(),
    }).where(eq(s.payments.id, row.id));
    if (charge.status !== 'pending') await settlePayment(row.id, charge.status, charge.raw);
    return { ok: true, data: { paymentId: row.id, method, status: charge.status, entity: charge.reference?.entity, reference: charge.reference?.number } };
  } catch (err) {
    console.error(err);
    await db.update(s.payments).set({ status: 'failed', updatedAt: new Date() }).where(eq(s.payments.id, row.id));
    return { ok: false, message: 'Não foi possível iniciar o pagamento. Tente novamente dentro de alguns minutos.' };
  }
}

export async function checkPayment(paymentId: number): Promise<{ status: string }> {
  const customerId = await requireCustomer();
  const [row] = await db.select({ p: s.payments, customerId: s.invoices.customerId }).from(s.payments)
    .innerJoin(s.invoices, eq(s.invoices.id, s.payments.invoiceId)).where(eq(s.payments.id, paymentId)).limit(1);
  if (!row || row.customerId !== customerId) return { status: 'failed' };
  if (row.p.status !== 'pending' || !row.p.providerRef) return { status: row.p.status };
  const { status, raw } = await getCharge(row.p.providerRef);
  await settlePayment(paymentId, status, raw);
  const [after] = await db.select({ status: s.payments.status }).from(s.payments).where(eq(s.payments.id, paymentId));
  return { status: after?.status ?? status };
}

