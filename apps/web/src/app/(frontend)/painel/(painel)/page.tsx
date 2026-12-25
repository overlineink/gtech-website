import { requireAdminPage } from '@/lib/admin-guard';
import Link from 'next/link';
import { eq, sql } from 'drizzle-orm';
import { db, schema as s } from '@/db';
import { StateChip } from '@/components/status-ui';
import { getNetworkStatus } from '@/lib/status';

export default async function AdminHome() {
  await requireAdminPage();
  const [st, [t], [i], [a]] = await Promise.all([
    getNetworkStatus(),
    db.select({ n: sql<number>`count(*)::int` }).from(s.tickets).where(sql`${s.tickets.status} <> 'resolved'`),
    db.select({ n: sql<number>`count(*)::int` }).from(s.installationRequests).where(eq(s.installationRequests.status, 'received')),
    db.select({ n: sql<number>`count(*)::int` }).from(s.coverageAlerts),
  ]);
  const cards = [
    ['Incidentes em curso', st.active.length, '/painel/estado'],
    ['Tickets por resolver', t.n, '/painel/tickets'],
    ['Instalações por agendar', i.n, '/painel/instalacoes'],
    ['Pedidos "Avisem-me"', a.n, '/painel/zonas'],
  ] as const;
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-semibold">Resumo</h1>
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]">
        {cards.map(([l, n, h]) => <Link key={l} href={h} className="card flex flex-col gap-1 p-6 text-ink hover:text-ink"><span className="text-muted">{l}</span><span className="font-display text-4xl font-semibold">{n}</span></Link>)}
      </div>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Serviços agora</h2>
        <ul className="overflow-hidden rounded-2xl border border-line">
          {st.services.map((x) => <li key={x.service.id} className="flex items-center justify-between border-b border-line px-5 py-3 last:border-0"><span>{x.service.name}</span><StateChip state={x.state} /></li>)}
        </ul>
      </section>
    </div>
  );
}
