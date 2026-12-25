import 'server-only';
import { desc, eq } from 'drizzle-orm';
import { db, schema as s } from '@/db';

export type RequestRow = { id: string; kind: 'instalacao' | 'avisem-me'; title: string; detail: string; phone: string; status: string; createdAt: Date };

const STATUS: Record<string, string> = { received: 'Novo', scheduled: 'Agendado', installed: 'Instalado', cancelled: 'Cancelado' };

/** Pedidos que chegam pelos formulários do site: instalações e “Avisem-me”. */
export async function recentRequests(limit = 5): Promise<RequestRow[]> {
  const [inst, alerts] = await Promise.all([
    db.select({ r: s.installationRequests, zone: s.zones.name, plan: s.plans.name }).from(s.installationRequests)
      .leftJoin(s.zones, eq(s.zones.id, s.installationRequests.zoneId)).leftJoin(s.plans, eq(s.plans.id, s.installationRequests.planId))
      .orderBy(desc(s.installationRequests.createdAt)).limit(limit),
    db.select({ a: s.coverageAlerts, zone: s.zones.name }).from(s.coverageAlerts).leftJoin(s.zones, eq(s.zones.id, s.coverageAlerts.zoneId))
      .orderBy(desc(s.coverageAlerts.createdAt)).limit(limit),
  ]);
  const rows: RequestRow[] = [
    ...inst.map(({ r, zone, plan }) => ({ id: r.code, kind: 'instalacao' as const, title: `Pedido de instalação${plan ? ` · ${plan}` : ''}`, detail: [r.name, r.neighborhood, zone].filter(Boolean).join(' · '), phone: r.phone, status: STATUS[r.status] ?? r.status, createdAt: r.createdAt })),
    ...alerts.map(({ a, zone }) => ({ id: `AV-${a.id}`, kind: 'avisem-me' as const, title: 'Avisem-me (sem cobertura)', detail: [a.neighborhood, zone].filter(Boolean).join(' · ') || '—', phone: a.phone, status: 'Novo', createdAt: a.createdAt })),
  ];
  return rows.sort((x, y) => +y.createdAt - +x.createdAt).slice(0, limit);
}

export function ago(d: Date, now = new Date()) {
  const m = Math.round((+now - +d) / 60000);
  if (m < 60) return `há ${Math.max(1, m)} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `há ${h} h`;
  const days = Math.round(h / 24);
  return days === 1 ? 'ontem' : `há ${days} dias`;
}
