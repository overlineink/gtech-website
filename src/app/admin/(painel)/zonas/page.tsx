import { requireAdminPage } from '@/lib/admin-guard';
import { asc, desc, eq } from 'drizzle-orm';
import { updateZone } from '@/app/actions/admin';
import { db, schema as s } from '@/db';
import { formatDate, formatPhone } from '@/lib/format';

export default async function AdminZonas() {
  await requireAdminPage();
  const [zones, alerts] = await Promise.all([
    db.select().from(s.zones).orderBy(asc(s.zones.sortOrder)),
    db.select({ a: s.coverageAlerts, zone: s.zones.name }).from(s.coverageAlerts).leftJoin(s.zones, eq(s.zones.id, s.coverageAlerts.zoneId)).orderBy(desc(s.coverageAlerts.createdAt)).limit(100),
  ]);
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-semibold">Zonas de cobertura</h1>
      <div className="flex flex-col gap-3">
        {zones.map((z) => (
          <form key={z.id} action={updateZone} className="card grid items-end gap-3 p-5 md:grid-cols-[1.2fr_1fr_1fr_1fr_1fr_1.4fr_auto_auto]">
            <input type="hidden" name="id" value={z.id} />
            <p className="font-display text-lg font-semibold">{z.name}</p>
            <label className="label">Estado<select className="field" name="status" defaultValue={z.status}><option value="available">Disponível</option><option value="expanding">Sob consulta</option><option value="soon">Brevemente</option></select></label>
            <label className="label">Tecnologia<input className="field" name="technology" defaultValue={z.technology} /></label>
            <label className="label">Vel. máxima<input className="field" name="maxSpeed" defaultValue={z.maxSpeed ?? ''} /></label>
            <label className="label">Prazo<input className="field" name="installEta" defaultValue={z.installEta} /></label>
            <label className="label">Previsão<input className="field" name="forecast" defaultValue={z.forecast ?? ''} /></label>
            <label className="flex min-h-12 items-center gap-2 text-sm"><input type="checkbox" name="freeInstall" defaultChecked={z.freeInstall} className="h-5 w-5 accent-ink" />Instalação grátis</label>
            <button className="btn-primary">Guardar</button>
          </form>
        ))}
      </div>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Pedidos “Avisem-me” ({alerts.length})</h2>
        <ul className="overflow-hidden rounded-2xl border border-line">
          {alerts.map(({ a, zone }) => <li key={a.id} className="flex justify-between border-b border-line px-5 py-3 text-[15px] last:border-0"><span>{formatPhone(a.phone)} · {zone ?? '—'}{a.neighborhood && ` · ${a.neighborhood}`}</span><span className="text-muted">{formatDate(a.createdAt, { day: 'numeric', month: 'short' })}</span></li>)}
          {alerts.length === 0 && <li className="p-5 text-muted">Ainda sem pedidos.</li>}
        </ul>
      </section>
    </div>
  );
}
