'use server';

import { and, asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { contactPreferences, ticketCategories } from '@data/site-content';
import { db, schema as s } from '@/db';
import { LUANDA_OFFSET_MS, formatDate } from '@/lib/format';
import { TOO_MANY, allowed, clientIp } from '@/lib/rate-limit';
import { sendSms } from '@/lib/sms';
import { optionalEmail, phoneSchema, str, toFieldErrors, type FormState } from '@/lib/validation';
import { siteUrl } from '@/lib/site';

async function zoneBySlug(slug: string) {
  const [z] = await db.select().from(s.zones).where(eq(s.zones.slug, slug)).limit(1);
  return z ?? null;
}

/* ---------- Avisem-me (zona sem cobertura) ---------- */
export async function subscribeCoverageAlert(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = z.object({ phone: phoneSchema, zone: z.string().min(1), neighborhood: z.string().trim().max(120) })
    .safeParse({ phone: str(fd, 'phone'), zone: str(fd, 'zone'), neighborhood: str(fd, 'neighborhood') });
  if (!parsed.success) return { ok: false, errors: toFieldErrors(parsed.error) };
  if (!(await allowed('alertIp', await clientIp()))) return { ok: false, errors: { phone: TOO_MANY } };
  const zone = await zoneBySlug(parsed.data.zone);
  await db.insert(s.coverageAlerts).values({ zoneId: zone?.id ?? null, neighborhood: parsed.data.neighborhood || null, phone: parsed.data.phone });
  return { ok: true, message: 'Registado. Enviamos SMS quando a rede chegar.' };
}

/* ---------- Alertas do estado da rede ---------- */
export async function subscribeStatusAlerts(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = z.object({ phone: phoneSchema, zone: z.string() }).safeParse({ phone: str(fd, 'phone'), zone: str(fd, 'zone') });
  if (!parsed.success) return { ok: false, errors: toFieldErrors(parsed.error) };
  if (!(await allowed('alertIp', await clientIp()))) return { ok: false, errors: { phone: TOO_MANY } };
  const zone = parsed.data.zone ? await zoneBySlug(parsed.data.zone) : null;
  await db.insert(s.statusSubscribers).values({ phone: parsed.data.phone, zoneId: zone?.id ?? null }).onConflictDoNothing();
  return { ok: true, message: 'Subscrito. Vai receber um SMS sempre que houver uma falha ou manutenção na sua zona.' };
}

/* ---------- Tickets ---------- */
const ticketSchema = z.object({
  category: z.enum(ticketCategories, { message: 'Escolha o tipo de problema.' }),
  name: z.string().trim().min(2, 'Indique o seu nome.').max(120),
  phone: phoneSchema,
  email: optionalEmail,
  customerCode: z.string().trim().max(20),
  description: z.string().trim().min(4, 'Descreva o problema em poucas palavras.').max(4000),
  contactPref: z.enum(contactPreferences),
});

export async function createTicket(_: FormState, fd: FormData): Promise<FormState<{ code: string; category: string }>> {
  const parsed = ticketSchema.safeParse({
    category: str(fd, 'category'), name: str(fd, 'name'), phone: str(fd, 'phone'), email: str(fd, 'email'),
    customerCode: str(fd, 'customerCode'), description: str(fd, 'description'), contactPref: str(fd, 'contactPref') || 'WhatsApp',
  });
  if (!parsed.success) return { ok: false, errors: toFieldErrors(parsed.error), message: 'Corrija os campos assinalados.' };
  const d = parsed.data;
  if (!(await allowed('ticketIp', await clientIp())) || !(await allowed('ticketPhone', d.phone))) return { ok: false, message: TOO_MANY };
  const [customer] = await db.select({ id: s.customers.id }).from(s.customers).where(eq(s.customers.phone, d.phone)).limit(1);
  const [t] = await db.insert(s.tickets).values({
    name: d.name, phone: d.phone, email: d.email, customerCode: d.customerCode || null, category: d.category,
    description: d.description, contactPref: d.contactPref, customerId: customer?.id ?? null,
  }).returning({ code: s.tickets.code });
  void sendSms(d.phone, `G Tecnologia: recebemos o seu pedido ${t.code}. Respondemos em breve. Acompanhe em ${siteUrl()}/suporte`).catch(() => {});
  return { ok: true, data: { code: t.code, category: d.category } };
}

export type TicketView = {
  code: string; category: string; status: 'received' | 'in_review' | 'assigned' | 'resolved'; createdLabel: string; assignee: string | null;
  messages: { author: 'customer' | 'staff'; body: string; when: string }[];
};

const lookupSchema = z.object({
  code: z.string().trim().toUpperCase().transform((v) => (/^\d+$/.test(v) ? `TK-${v.padStart(6, '0')}` : v)).pipe(z.string().regex(/^TK-\d{4,}$/, 'Escreva o número do ticket (ex.: TK-001234). Está no SMS que recebeu.')),
  phone: phoneSchema,
});

/** Procura por número + telemóvel do pedido, para não expor tickets de outras pessoas. */
export async function findTicket(_: FormState<TicketView>, fd: FormData): Promise<FormState<TicketView>> {
  const parsed = lookupSchema.safeParse({ code: str(fd, 'code'), phone: str(fd, 'phone') });
  if (!parsed.success) return { ok: false, errors: toFieldErrors(parsed.error) };
  if (!(await allowed('lookupIp', await clientIp()))) return { ok: false, message: TOO_MANY };
  const [t] = await db.select().from(s.tickets).where(and(eq(s.tickets.code, parsed.data.code), eq(s.tickets.phone, parsed.data.phone))).limit(1);
  if (!t) return { ok: false, message: `Não encontrámos o ticket ${parsed.data.code} com esse telemóvel.` };
  return { ok: true, data: await ticketView(t.id) };
}

async function ticketView(id: number): Promise<TicketView> {
  const [t] = await db.select().from(s.tickets).where(eq(s.tickets.id, id));
  const msgs = await db.select().from(s.ticketMessages).where(eq(s.ticketMessages.ticketId, id)).orderBy(asc(s.ticketMessages.createdAt));
  return {
    code: t.code, category: t.category, status: t.status, assignee: t.assignee,
    createdLabel: formatDate(t.createdAt, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
    messages: msgs.map((m) => ({ author: m.author, body: m.body, when: formatDate(m.createdAt, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) })),
  };
}

export async function addTicketMessage(_: FormState<TicketView>, fd: FormData): Promise<FormState<TicketView>> {
  const parsed = lookupSchema.extend({ body: z.string().trim().min(2, 'Escreva a mensagem.').max(4000) })
    .safeParse({ code: str(fd, 'code'), phone: str(fd, 'phone'), body: str(fd, 'body') });
  if (!parsed.success) return { ok: false, errors: toFieldErrors(parsed.error) };
  if (!(await allowed('lookupIp', await clientIp()))) return { ok: false, message: TOO_MANY };
  const [t] = await db.select().from(s.tickets).where(and(eq(s.tickets.code, parsed.data.code), eq(s.tickets.phone, parsed.data.phone))).limit(1);
  if (!t) return { ok: false, message: 'Ticket não encontrado.' };
  await db.insert(s.ticketMessages).values({ ticketId: t.id, author: 'customer', body: parsed.data.body });
  await db.update(s.tickets).set({ updatedAt: new Date() }).where(eq(s.tickets.id, t.id));
  return { ok: true, message: 'Mensagem enviada ao técnico.', data: await ticketView(t.id) };
}

/* ---------- Pedido de instalação ---------- */
const installSchema = z.object({
  zone: z.string().min(1),
  neighborhood: z.string().trim().min(2, 'Indique o bairro.').max(120),
  street: z.string().trim().max(200),
  landmark: z.string().trim().max(200),
  plan: z.string().min(1, 'Escolha um plano.'),
  extras: z.array(z.enum(['mesh', 'ups'])),
  customerType: z.enum(['individual', 'business']),
  name: z.string().trim().min(2, 'Campo obrigatório.').max(160),
  document: z.string().trim().min(5, 'Indique o BI ou o NIF.').max(30),
  phone: phoneSchema,
  email: optionalEmail,
  visitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Escolha o dia da visita.'),
  period: z.enum(['morning', 'afternoon']),
  commitment: z.enum(['yes', 'no']),
  terms: z.literal('on', { message: 'Aceite as condições para confirmar o pedido.' }),
});

export async function createInstallation(_: FormState, fd: FormData): Promise<FormState<{ code: string }>> {
  const parsed = installSchema.safeParse({
    zone: str(fd, 'zone'), neighborhood: str(fd, 'neighborhood'), street: str(fd, 'street'), landmark: str(fd, 'landmark'),
    plan: str(fd, 'plan'), extras: fd.getAll('extras').map(String), customerType: str(fd, 'customerType') || 'individual',
    name: str(fd, 'name'), document: str(fd, 'document'), phone: str(fd, 'phone'), email: str(fd, 'email'),
    visitDate: str(fd, 'visitDate'), period: str(fd, 'period') || 'morning', commitment: str(fd, 'commitment') || 'yes', terms: str(fd, 'terms'),
  });
  if (!parsed.success) return { ok: false, errors: toFieldErrors(parsed.error), message: 'Corrija os campos assinalados.' };
  const d = parsed.data;
  if (!(await allowed('installIp', await clientIp()))) return { ok: false, message: TOO_MANY };
  const zone = await zoneBySlug(d.zone);
  if (!zone || zone.status === 'soon') return { ok: false, message: 'Esta zona ainda não tem cobertura.' };
  const [plan] = await db.select().from(s.plans).where(and(eq(s.plans.slug, d.plan), eq(s.plans.active, true))).limit(1);
  if (!plan || plan.segment !== (d.customerType === 'business' ? 'business' : 'residential')) return { ok: false, errors: { plan: 'Escolha um plano.' } };

  // Dia da visita: dia útil entre amanhã e daqui a 21 dias (datas de Luanda)
  const visit = new Date(`${d.visitDate}T12:00:00Z`);
  const today = new Date(Date.now() + LUANDA_OFFSET_MS).toISOString().slice(0, 10);
  const days = Math.round((Date.parse(`${d.visitDate}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
  const wd = visit.getUTCDay();
  if (wd === 0 || wd === 6 || days < 1 || days > 21) return { ok: false, errors: { visitDate: 'Escolha um dia útil nas próximas 3 semanas, a partir de amanhã.' } };

  const [customer] = await db.select({ id: s.customers.id }).from(s.customers).where(eq(s.customers.phone, d.phone)).limit(1);
  const [row] = await db.insert(s.installationRequests).values({
    zoneId: zone.id, neighborhood: d.neighborhood, street: d.street || null, landmark: d.landmark || null, planId: plan.id,
    extras: d.extras, customerType: d.customerType, name: d.name, document: d.document, phone: d.phone, email: d.email,
    visitDate: d.visitDate, period: d.period, commitment: d.commitment === 'yes', customerId: customer?.id ?? null,
  }).returning({ code: s.installationRequests.code });
  void sendSms(d.phone, `G Tecnologia: pedido ${row.code} recebido. Visita a ${formatDate(visit, { weekday: 'long', day: 'numeric', month: 'long' })}, ${d.period === 'morning' ? 'manhã' : 'tarde'}. Confirmamos por SMS.`).catch(() => {});
  return { ok: true, data: { code: row.code } };
}
