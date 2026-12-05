import { requireAdminPage } from '@/lib/admin-guard';
import { asc, desc, gte, isNull } from 'drizzle-orm';
import { addIncidentUpdate, deleteMaintenance } from '@/app/actions/admin';
import { db, schema as s } from '@/db';
import { IncidentForm, MaintenanceForm } from '@/components/admin/forms';
import { StateChip } from '@/components/status-ui';
import { formatDate, formatTime } from '@/lib/format';
import { INCIDENT_STATUS_LABEL } from '@/lib/status';

export default async function AdminEstado() {
  await requireAdminPage();
  const [services, zones, active, updates, maints] = await Promise.all([
    db.select().from(s.services).orderBy(asc(s.services.sortOrder)),
    db.select().from(s.zones).orderBy(asc(s.zones.sortOrder)),
    db.select().from(s.incidents).where(isNull(s.incidents.resolvedAt)).orderBy(desc(s.incidents.startedAt)),
    db.select().from(s.incidentUpdates).orderBy(desc(s.incidentUpdates.createdAt)),
    db.select().from(s.maintenances).where(gte(s.maintenances.endsAt, new Date())).orderBy(asc(s.maintenances.startsAt)),
  ]);
  const name = (list: { id: number; name: string }[], id: number | null) => (id == null ? 'Todas as zonas' : list.find((x) => x.id === id)?.name ?? '—');
  const opts = (list: { id: number; name: string }[]) => list.map(({ id, name }) => ({ id, name }));

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-semibold">Estado da rede</h1>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Incidentes em curso ({active.length})</h2>
        {active.length === 0 && <p className="text-muted">Nenhum. O site mostra “Tudo normal”.</p>}
        {active.map((i) => (
          <article key={i.id} className="card flex flex-col gap-3 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-semibold">{i.title}</h3><StateChip state={i.severity} /></div>
            <p className="text-sm text-muted">{name(services, i.serviceId)} · {name(zones, i.zoneId)} · desde {formatDate(i.startedAt, { day: 'numeric', month: 'short' })} {formatTime(i.startedAt)}</p>
            <ol className="flex flex-col gap-1 text-sm">{updates.filter((u) => u.incidentId === i.id).map((u) => <li key={u.id}><b>{INCIDENT_STATUS_LABEL[u.status]}</b> · {formatTime(u.createdAt)} — {u.message}</li>)}</ol>
            <form action={addIncidentUpdate} className="flex flex-wrap items-end gap-2.5 border-t border-line pt-3">
              <input type="hidden" name="incidentId" value={i.id} />
              <label className="label w-48">Novo estado<select className="field" name="status" defaultValue={i.status}>{Object.entries(INCIDENT_STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <label className="label min-w-[240px] flex-1">Atualização pública<input className="field" name="message" required /></label>
              <label className="flex min-h-12 items-center gap-2 text-sm"><input type="checkbox" name="notify" className="h-5 w-5 accent-ink" />SMS</label>
              <button className="btn-primary">Publicar</button>
            </form>
          </article>
        ))}
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        <IncidentForm services={opts(services)} zones={opts(zones)} />
        <div className="flex flex-col gap-4">
          <MaintenanceForm services={opts(services)} zones={opts(zones)} />
          {maints.map((m) => (
            <form key={m.id} action={deleteMaintenance} className="card flex items-center justify-between gap-3 p-4 text-sm">
              <input type="hidden" name="id" value={m.id} />
              <span><b>{m.title}</b><br />{formatDate(m.startsAt, { weekday: 'short', day: 'numeric', month: 'short' })} {formatTime(m.startsAt)}–{formatTime(m.endsAt)} · {name(zones, m.zoneId)}</span>
              <button className="btn-outline min-h-10">Remover</button>
            </form>
          ))}
        </div>
      </div>
    </div>
  );
}
