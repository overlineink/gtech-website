'use server';

import bcrypt from 'bcryptjs';
import { eq, isNull, or } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db, schema as s } from '@/db';
import { allowed, clientIp } from '@/lib/rate-limit';
import { endAdminSession, getAdminSession, startAdminSession } from '@/lib/session';
import { sendSms } from '@/lib/sms';
import { str, toFieldErrors, type FormState } from '@/lib/validation';
import { siteUrl } from '@/lib/site';

async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect('/painel/entrar');
  return session;
}

function refreshPublic() {
  for (const p of ['/', '/estado', '/cobertura', '/suporte', '/cliente']) revalidatePath(p);
}

/* ---------- Sessão ---------- */
// Hash fictício para que o tempo de resposta seja igual exista ou não o e-mail.
let dummyHash: string | null = null;

export async function adminLogin(_: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, 'email').trim().toLowerCase();
  if (!(await allowed('adminIp', await clientIp())) || !(await allowed('adminEmail', email))) return { ok: false, message: 'Demasiadas tentativas. Aguarde 15 minutos.' };
  const [admin] = await db.select().from(s.adminUsers).where(eq(s.adminUsers.email, email)).limit(1);
  const ok = await bcrypt.compare(str(fd, 'password'), admin?.passwordHash ?? (dummyHash ??= await bcrypt.hash('sem-conta', 12)));
  if (!admin || !ok) return { ok: false, message: 'E-mail ou palavra-passe incorretos.' };
  await startAdminSession(admin.id, admin.email);
  redirect('/painel');
}

export async function adminLogout() {
  await endAdminSession();
  redirect('/painel/entrar');
}

/* ---------- Alertas SMS aos subscritores ---------- */
async function notifySubscribers(zoneId: number | null, text: string) {
  const subs = await db.select().from(s.statusSubscribers)
    .where(zoneId ? or(isNull(s.statusSubscribers.zoneId), eq(s.statusSubscribers.zoneId, zoneId)) : undefined);
  const phones = [...new Set(subs.map((x) => x.phone))];
  await Promise.allSettled(phones.map((p) => sendSms(p, text)));
}

/* ---------- Incidentes ---------- */
const incidentSchema = z.object({
  title: z.string().trim().min(4, 'Título obrigatório.'),
  serviceId: z.coerce.number().int().positive('Escolha o serviço.'),
  zoneId: z.coerce.number().int().optional(),
  severity: z.enum(['degraded', 'outage']),
  message: z.string().trim().min(4, 'Escreva a primeira atualização.'),
  eta: z.string().trim().max(80),
  notify: z.boolean(),
});

export async function createIncident(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = incidentSchema.safeParse({
    title: str(fd, 'title'), serviceId: str(fd, 'serviceId'), zoneId: str(fd, 'zoneId') || undefined, severity: str(fd, 'severity'),
    message: str(fd, 'message'), eta: str(fd, 'eta'), notify: fd.get('notify') === 'on',
  });
  if (!parsed.success) return { ok: false, errors: toFieldErrors(parsed.error) };
  const d = parsed.data;
  const zoneId = d.zoneId && d.zoneId > 0 ? d.zoneId : null;
  const [inc] = await db.insert(s.incidents).values({ title: d.title, serviceId: d.serviceId, zoneId, severity: d.severity, eta: d.eta || null }).returning();
  await db.insert(s.incidentUpdates).values({ incidentId: inc.id, status: 'investigating', message: d.message });
  if (d.notify) await notifySubscribers(zoneId, `G Tecnologia: ${d.title}. ${d.message} Siga em ${siteUrl()}/estado`);
  refreshPublic();
  return { ok: true, message: 'Incidente publicado.' };
}

export async function addIncidentUpdate(fd: FormData) {
  await requireAdmin();
  const parsed = z.object({
    incidentId: z.coerce.number().int().positive(),
    status: z.enum(['investigating', 'identified', 'monitoring', 'resolved']),
    message: z.string().trim().min(2),
    notify: z.boolean(),
  }).safeParse({ incidentId: str(fd, 'incidentId'), status: str(fd, 'status'), message: str(fd, 'message'), notify: fd.get('notify') === 'on' });
  if (!parsed.success) return;
  const d = parsed.data;
  await db.insert(s.incidentUpdates).values({ incidentId: d.incidentId, status: d.status, message: d.message });
  const [inc] = await db.update(s.incidents)
    .set({ status: d.status, resolvedAt: d.status === 'resolved' ? new Date() : null })
    .where(eq(s.incidents.id, d.incidentId)).returning();
  if (d.notify && inc) await notifySubscribers(inc.zoneId, `G Tecnologia: ${inc.title} — ${d.status === 'resolved' ? 'resolvido' : 'atualização'}: ${d.message}`);
  refreshPublic();
}

/* ---------- Manutenções ---------- */
export async function createMaintenance(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = z.object({
    title: z.string().trim().min(4, 'Título obrigatório.'),
    description: z.string().trim().min(4, 'Descreva o impacto.'),
    serviceId: z.coerce.number().int().positive('Escolha o serviço.'),
    zoneId: z.coerce.number().int().optional(),
    startsAt: z.string().min(10, 'Indique o início.'),
    endsAt: z.string().min(10, 'Indique o fim.'),
  }).safeParse({ title: str(fd, 'title'), description: str(fd, 'description'), serviceId: str(fd, 'serviceId'), zoneId: str(fd, 'zoneId') || undefined, startsAt: str(fd, 'startsAt'), endsAt: str(fd, 'endsAt') });
  if (!parsed.success) return { ok: false, errors: toFieldErrors(parsed.error) };
  const d = parsed.data;
  // datetime-local chega sem fuso: interpretar como hora de Luanda (UTC+1)
  const toDate = (v: string) => new Date(`${v}:00+01:00`);
  const startsAt = toDate(d.startsAt), endsAt = toDate(d.endsAt);
  if (!(endsAt > startsAt)) return { ok: false, errors: { endsAt: 'O fim tem de ser depois do início.' } };
  await db.insert(s.maintenances).values({ title: d.title, description: d.description, serviceId: d.serviceId, zoneId: d.zoneId && d.zoneId > 0 ? d.zoneId : null, startsAt, endsAt });
  refreshPublic();
  return { ok: true, message: 'Manutenção agendada.' };
}

export async function deleteMaintenance(fd: FormData) {
  await requireAdmin();
  await db.delete(s.maintenances).where(eq(s.maintenances.id, Number(str(fd, 'id'))));
  refreshPublic();
}

/* ---------- Tickets ---------- */
export async function updateTicket(fd: FormData) {
  await requireAdmin();
  const id = Number(str(fd, 'id'));
  const status = z.enum(['received', 'in_review', 'assigned', 'resolved']).safeParse(str(fd, 'status'));
  const reply = str(fd, 'reply').trim();
  const assignee = str(fd, 'assignee').trim();
  const [t] = await db.update(s.tickets).set({
    ...(status.success ? { status: status.data } : {}), assignee: assignee || null, updatedAt: new Date(),
  }).where(eq(s.tickets.id, id)).returning();
  if (t && reply) {
    await db.insert(s.ticketMessages).values({ ticketId: id, author: 'staff', body: reply });
    await sendSms(t.phone, `G Tecnologia: nova resposta ao pedido ${t.code}. Veja em ${siteUrl()}/suporte`).catch(() => {});
  }
  revalidatePath('/painel/tickets');
  revalidatePath(`/painel/tickets/${t?.code}`);
}

/* ---------- Instalações ---------- */
export async function updateInstallation(fd: FormData) {
  await requireAdmin();
  const status = z.enum(['received', 'scheduled', 'installed', 'cancelled']).safeParse(str(fd, 'status'));
  if (!status.success) return;
  const [r] = await db.update(s.installationRequests).set({ status: status.data }).where(eq(s.installationRequests.id, Number(str(fd, 'id')))).returning();
  if (r && status.data === 'scheduled') await sendSms(r.phone, `G Tecnologia: a visita do pedido ${r.code} está confirmada para ${r.visitDate}, ${r.period === 'morning' ? 'manhã' : 'tarde'}.`).catch(() => {});
  revalidatePath('/painel/instalacoes');
}

/* ---------- Zonas e planos ---------- */
export async function updateZone(fd: FormData) {
  await requireAdmin();
  const parsed = z.object({
    id: z.coerce.number().int(), status: z.enum(['available', 'expanding', 'soon']), technology: z.string().trim().min(1),
    maxSpeed: z.string().trim(), installEta: z.string().trim().min(1), forecast: z.string().trim(), freeInstall: z.boolean(),
  }).safeParse({ id: str(fd, 'id'), status: str(fd, 'status'), technology: str(fd, 'technology'), maxSpeed: str(fd, 'maxSpeed'), installEta: str(fd, 'installEta'), forecast: str(fd, 'forecast'), freeInstall: fd.get('freeInstall') === 'on' });
  if (!parsed.success) return;
  const { id, ...d } = parsed.data;
  await db.update(s.zones).set({ ...d, maxSpeed: d.maxSpeed || null, forecast: d.forecast || null }).where(eq(s.zones.id, id));
  refreshPublic();
  revalidatePath('/painel/zonas');
}

export async function updatePlan(fd: FormData) {
  await requireAdmin();
  const num = (k: string) => (str(fd, k).trim() === '' ? null : Number(str(fd, k)));
  const parsed = z.object({
    id: z.coerce.number().int(), name: z.string().trim().min(2), downloadMbps: z.number().int().positive().nullable(), uploadMbps: z.number().int().positive().nullable(),
    priceKz: z.number().int().nonnegative().nullable(), features: z.array(z.string()), audience: z.string().trim(), active: z.boolean(),
  }).safeParse({
    id: str(fd, 'id'), name: str(fd, 'name'), downloadMbps: num('downloadMbps'), uploadMbps: num('uploadMbps'), priceKz: num('priceKz'),
    features: str(fd, 'features').split('\n').map((x) => x.trim()).filter(Boolean), audience: str(fd, 'audience'), active: fd.get('active') === 'on',
  });
  if (!parsed.success) return;
  const { id, ...d } = parsed.data;
  await db.update(s.plans).set({ ...d, audience: d.audience || null }).where(eq(s.plans.id, id));
  refreshPublic();
  revalidatePath('/painel/planos');
}

