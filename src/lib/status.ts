import 'server-only';
import { cache } from 'react';
import { asc, desc, gte, inArray, isNull, or } from 'drizzle-orm';
import { db, schema as s } from '@/db';
import type { Incident, IncidentUpdate, Maintenance, Service, Zone } from '@/db/schema';
import { dayKey, formatDate, startOfLuandaDay } from './format';

export type ServiceState = 'ok' | 'degraded' | 'outage' | 'maintenance';
const RANK: Record<ServiceState, number> = { ok: 0, maintenance: 1, degraded: 2, outage: 3 };
const worst = (a: ServiceState, b: ServiceState) => (RANK[b] > RANK[a] ? b : a);

export const STATE_LABEL: Record<ServiceState, string> = {
  ok: 'Normal',
  degraded: 'Lentidão',
  outage: 'Interrupção',
  maintenance: 'Manutenção',
};

export const INCIDENT_STATUS_LABEL: Record<Incident['status'], string> = {
  investigating: 'A investigar',
  identified: 'Causa identificada',
  monitoring: 'A monitorizar',
  resolved: 'Resolvido',
};

export type DayBar = { key: string; label: string; state: ServiceState };
export type ServiceStatus = {
  service: Service;
  zoneNames: string[];
  state: ServiceState;
  uptime: number; // 0–100
  bars: DayBar[];
};

export type ActiveIncident = Incident & { updates: IncidentUpdate[]; serviceName: string; zoneName: string | null };

export type NetworkStatus = {
  generatedAt: Date;
  zoneFilter: Zone | null;
  services: ServiceStatus[];
  overall: ServiceState;
  active: ActiveIncident[];
  upcoming: (Maintenance & { serviceName: string; zoneName: string | null })[];
  history: (Incident & { serviceName: string; zoneName: string | null })[];
};

const WINDOW_DAYS = 90;
const DAY = 86_400_000;

function affectsZone(zoneId: number | null, filter: Zone | null) {
  return !filter || zoneId == null || zoneId === filter.id;
}

/**
 * Estado da rede calculado a partir dos incidentes e manutenções publicados no painel.
 * Disponibilidade = 100% − tempo em interrupção (lentidão e manutenção não contam como indisponível).
 */
export async function getNetworkStatus(zoneSlug?: string | null, now = new Date()): Promise<NetworkStatus> {
  const windowStart = new Date(startOfLuandaDay(now).getTime() - (WINDOW_DAYS - 1) * DAY);

  const [zoneRows, serviceRows, links, incidentRows, maintRows] = await Promise.all([
    db.select().from(s.zones).orderBy(asc(s.zones.sortOrder)),
    db.select().from(s.services).orderBy(asc(s.services.sortOrder)),
    db.select().from(s.serviceZones),
    db.select().from(s.incidents)
      .where(or(isNull(s.incidents.resolvedAt), gte(s.incidents.resolvedAt, windowStart)))
      .orderBy(desc(s.incidents.startedAt)),
    db.select().from(s.maintenances).where(gte(s.maintenances.endsAt, windowStart)).orderBy(asc(s.maintenances.startsAt)),
  ]);

  const activeIds = incidentRows.filter((i) => !i.resolvedAt).map((i) => i.id);
  const updateRows = activeIds.length
    ? await db.select().from(s.incidentUpdates).where(inArray(s.incidentUpdates.incidentId, activeIds)).orderBy(desc(s.incidentUpdates.createdAt))
    : [];

  const filter = zoneSlug ? zoneRows.find((z) => z.slug === zoneSlug) ?? null : null;
  const zoneName = (id: number | null) => (id == null ? null : zoneRows.find((z) => z.id === id)?.name ?? null);
  const serviceName = (id: number) => serviceRows.find((x) => x.id === id)?.name ?? '';
  const coveredZones = zoneRows.filter((z) => z.status !== 'soon');

  const services: ServiceStatus[] = [];
  for (const svc of serviceRows) {
    const zoneIds = svc.allZones ? coveredZones.map((z) => z.id) : links.filter((l) => l.serviceId === svc.id).map((l) => l.zoneId);
    if (filter && !zoneIds.includes(filter.id)) continue;

    const incs = incidentRows.filter((i) => i.serviceId === svc.id && affectsZone(i.zoneId, filter));
    const mts = maintRows.filter((m) => m.serviceId === svc.id && affectsZone(m.zoneId, filter));

    let state: ServiceState = 'ok';
    for (const i of incs) if (!i.resolvedAt) state = worst(state, i.severity);
    for (const m of mts) if (m.startsAt <= now && m.endsAt > now) state = worst(state, 'maintenance');

    // Tempo em interrupção: intervalos sobrepostos são unidos antes de somar.
    const outages = incs.filter((i) => i.severity === 'outage')
      .map((i) => [Math.max(i.startedAt.getTime(), windowStart.getTime()), (i.resolvedAt ?? now).getTime()] as [number, number])
      .filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
    let outageMs = 0, curStart = -1, curEnd = -1;
    for (const [a, b] of outages) {
      if (a > curEnd) { if (curEnd > curStart) outageMs += curEnd - curStart; curStart = a; curEnd = b; } else curEnd = Math.max(curEnd, b);
    }
    if (curEnd > curStart) outageMs += curEnd - curStart;

    const bars: DayBar[] = [];
    for (let d = 0; d < WINDOW_DAYS; d++) {
      const from = new Date(windowStart.getTime() + d * DAY);
      const to = new Date(Math.min(from.getTime() + DAY, now.getTime()));
      let dayState: ServiceState = 'ok';
      for (const i of incs) {
        const end = i.resolvedAt ?? now;
        if (i.startedAt < to && end > from) {
          dayState = worst(dayState, i.severity);
        }
      }
      for (const m of mts) if (m.startsAt < to && m.endsAt > from && m.startsAt <= now) dayState = worst(dayState, 'maintenance');
      bars.push({ key: dayKey(from), label: formatDate(from, { day: 'numeric', month: 'short' }), state: dayState });
    }
    const totalMs = now.getTime() - windowStart.getTime();
    services.push({
      service: svc,
      zoneNames: zoneRows.filter((z) => zoneIds.includes(z.id)).map((z) => z.name),
      state,
      uptime: Math.max(0, 100 - (outageMs / totalMs) * 100),
      bars,
    });
  }

  const active: ActiveIncident[] = incidentRows
    .filter((i) => !i.resolvedAt && affectsZone(i.zoneId, filter) && services.some((x) => x.service.id === i.serviceId))
    .map((i) => ({ ...i, updates: updateRows.filter((u) => u.incidentId === i.id), serviceName: serviceName(i.serviceId), zoneName: zoneName(i.zoneId) }));

  return {
    generatedAt: now,
    zoneFilter: filter,
    services,
    overall: services.reduce<ServiceState>((acc, x) => worst(acc, x.state), 'ok'),
    active,
    upcoming: maintRows
      .filter((m) => m.endsAt > now && affectsZone(m.zoneId, filter))
      .map((m) => ({ ...m, serviceName: serviceName(m.serviceId), zoneName: zoneName(m.zoneId) })),
    history: incidentRows
      .filter((i) => i.resolvedAt && affectsZone(i.zoneId, filter))
      .slice(0, 6)
      .map((i) => ({ ...i, serviceName: serviceName(i.serviceId), zoneName: zoneName(i.zoneId) })),
  };
}

/** Resumo curto para a barra de topo e para o cartão "A rede, agora". */
export const getStatusSummary = cache(async function getStatusSummary() {
  const st = await getNetworkStatus();
  const first = st.active[0];
  const text = first
    ? `${STATE_LABEL[first.severity]} ${first.zoneName ? `em ${first.zoneName}` : `— ${first.serviceName}`}`
    : st.overall === 'maintenance' ? 'Manutenção em curso' : 'Todos os serviços normais';
  return { overall: st.overall, text, services: st.services, active: st.active, generatedAt: st.generatedAt };
});
