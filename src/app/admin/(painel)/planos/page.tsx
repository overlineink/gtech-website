import { requireAdminPage } from '@/lib/admin-guard';
import { asc } from 'drizzle-orm';
import { updatePlan } from '@/app/actions/admin';
import { db, schema as s } from '@/db';

export default async function AdminPlanos() {
  await requireAdminPage();
  const plans = await db.select().from(s.plans).orderBy(asc(s.plans.sortOrder));
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-semibold">Planos</h1>
      <p className="text-muted">Deixe o preço vazio para mostrar “[PREÇO]” (residencial) ou “Sob proposta” (empresas).</p>
      {plans.map((p) => (
        <form key={p.id} action={updatePlan} className="card grid gap-3 p-6 md:grid-cols-4">
          <input type="hidden" name="id" value={p.id} />
          <label className="label">Nome<input className="field" name="name" defaultValue={p.name} /></label>
          <label className="label">Download (Mbps)<input className="field" name="downloadMbps" type="number" min={1} defaultValue={p.downloadMbps ?? ''} /></label>
          <label className="label">Upload (Mbps)<input className="field" name="uploadMbps" type="number" min={1} defaultValue={p.uploadMbps ?? ''} /></label>
          <label className="label">Preço/mês (Kz, com IVA)<input className="field" name="priceKz" type="number" min={0} defaultValue={p.priceKz ?? ''} /></label>
          <label className="label md:col-span-2">Vantagens (uma por linha)<textarea className="field min-h-28 py-3" name="features" defaultValue={p.features.join('\n')} /></label>
          <label className="label">Para quem<input className="field" name="audience" defaultValue={p.audience ?? ''} /></label>
          <div className="flex flex-col justify-end gap-3">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={p.active} className="h-5 w-5 accent-ink" />Visível no site ({p.segment === 'business' ? 'empresas' : 'residencial'})</label>
            <button className="btn-primary">Guardar</button>
          </div>
        </form>
      ))}
    </div>
  );
}
