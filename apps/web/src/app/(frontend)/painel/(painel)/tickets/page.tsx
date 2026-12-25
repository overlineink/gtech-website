import { requireAdminPage } from '@/lib/admin-guard';
import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { db, schema as s } from '@/db';
import { formatDate, formatPhone } from '@/lib/format';

const LABEL = { received: 'Recebido', in_review: 'Em análise', assigned: 'Técnico atribuído', resolved: 'Resolvido' } as const;

export default async function AdminTickets({ searchParams }: { searchParams: Promise<{ estado?: keyof typeof LABEL }> }) {
  await requireAdminPage();
  const { estado } = await searchParams;
  const rows = await db.select().from(s.tickets).where(estado && estado in LABEL ? eq(s.tickets.status, estado) : undefined).orderBy(desc(s.tickets.createdAt)).limit(200);
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-semibold">Tickets</h1>
      <nav className="flex flex-wrap gap-2" aria-label="Filtrar">
        <Link href="/painel/tickets" className="pill" aria-current={!estado ? 'page' : undefined}>Todos</Link>
        {Object.entries(LABEL).map(([k, v]) => <Link key={k} href={`/painel/tickets?estado=${k}`} className="pill" aria-current={estado === k ? 'page' : undefined}>{v}</Link>)}
      </nav>
      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[760px] text-left text-[15px]">
          <thead className="bg-surface text-sm text-muted"><tr><th className="p-3">Nº</th><th className="p-3">Cliente</th><th className="p-3">Categoria</th><th className="p-3">Estado</th><th className="p-3">Aberto</th></tr></thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id} className="border-t border-line">
                <td className="p-3"><Link href={`/painel/tickets/${t.code}`} className="font-semibold">{t.code}</Link></td>
                <td className="p-3">{t.name}<br /><span className="text-sm text-muted">{formatPhone(t.phone)} · {t.contactPref}</span></td>
                <td className="p-3">{t.category}</td><td className="p-3">{LABEL[t.status]}</td>
                <td className="p-3 text-sm text-muted">{formatDate(t.createdAt, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="p-6 text-muted">Sem tickets.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
