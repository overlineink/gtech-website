import { requireAdminPage } from '@/lib/admin-guard';
import { desc, eq } from 'drizzle-orm';
import { updateInstallation } from '@/app/actions/admin';
import { db, schema as s } from '@/db';
import { formatDate, formatPhone } from '@/lib/format';

export default async function AdminInstalacoes() {
  await requireAdminPage();
  const rows = await db.select({ r: s.installationRequests, zone: s.zones.name, plan: s.plans.name }).from(s.installationRequests)
    .innerJoin(s.zones, eq(s.zones.id, s.installationRequests.zoneId)).leftJoin(s.plans, eq(s.plans.id, s.installationRequests.planId))
    .orderBy(desc(s.installationRequests.createdAt)).limit(200);
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-semibold">Pedidos de instalação</h1>
      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[980px] text-left text-[15px]">
          <thead className="bg-surface text-sm text-muted"><tr><th className="p-3">Nº</th><th className="p-3">Cliente</th><th className="p-3">Morada</th><th className="p-3">Plano</th><th className="p-3">Visita</th><th className="p-3">Estado</th></tr></thead>
          <tbody>
            {rows.map(({ r, zone, plan }) => (
              <tr key={r.id} className="border-t border-line align-top">
                <td className="p-3 font-semibold">{r.code}</td>
                <td className="p-3">{r.name}{r.customerType === 'business' && ' (empresa)'}<br /><span className="text-sm text-muted">{formatPhone(r.phone)} · {r.document}</span></td>
                <td className="p-3">{zone} · {r.neighborhood}<br /><span className="text-sm text-muted">{[r.street, r.landmark].filter(Boolean).join(' · ')}</span></td>
                <td className="p-3">{plan}{r.extras.length > 0 && <><br /><span className="text-sm text-muted">+ {r.extras.join(', ')}</span></>}<br /><span className="text-sm text-muted">{r.commitment ? 'Com fidelização' : 'Sem fidelização'}</span></td>
                <td className="p-3">{formatDate(r.visitDate, { weekday: 'short', day: 'numeric', month: 'short' })} · {r.period === 'morning' ? 'manhã' : 'tarde'}</td>
                <td className="p-3">
                  <form action={updateInstallation} className="flex gap-2"><input type="hidden" name="id" value={r.id} />
                    <select className="field min-h-10 w-40" name="status" defaultValue={r.status} aria-label={`Estado de ${r.code}`}><option value="received">Recebido</option><option value="scheduled">Visita marcada</option><option value="installed">Instalado</option><option value="cancelled">Cancelado</option></select>
                    <button className="btn-outline min-h-10 px-4">OK</button>
                  </form>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-muted">Sem pedidos.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
