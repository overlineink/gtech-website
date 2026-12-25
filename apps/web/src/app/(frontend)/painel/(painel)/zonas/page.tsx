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
      <h1 className="text-3xl font-semibold">Pedidos “Avisem-me”</h1>
      <p className="card p-5 text-[15px]">As zonas (estado, prazo, tecnologia) editam-se agora no CMS: <a href="/admin/collections/zones">abrir Cobertura no CMS</a>.</p>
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
