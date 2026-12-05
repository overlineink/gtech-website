import { requireAdminPage } from '@/lib/admin-guard';
import { asc, eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { updateTicket } from '@/app/actions/admin';
import { db, schema as s } from '@/db';
import { formatDate, formatPhone } from '@/lib/format';

export default async function AdminTicket({ params }: { params: Promise<{ code: string }> }) {
  await requireAdminPage();
  const { code } = await params;
  const [t] = await db.select().from(s.tickets).where(eq(s.tickets.code, code)).limit(1);
  if (!t) notFound();
  const msgs = await db.select().from(s.ticketMessages).where(eq(s.ticketMessages.ticketId, t.id)).orderBy(asc(s.ticketMessages.createdAt));
  return (
    <div className="flex max-w-[860px] flex-col gap-6">
      <h1 className="text-3xl font-semibold">{t.code} · {t.category}</h1>
      <dl className="card grid gap-x-6 gap-y-2 p-6 text-[15px] sm:grid-cols-[160px_1fr]">
        <dt className="text-muted">Cliente</dt><dd>{t.name} {t.customerCode && `(${t.customerCode})`}</dd>
        <dt className="text-muted">Contacto</dt><dd><a href={`tel:+244${t.phone}`}>{formatPhone(t.phone)}</a> · prefere {t.contactPref}{t.email && ` · ${t.email}`}</dd>
        <dt className="text-muted">Aberto</dt><dd>{formatDate(t.createdAt, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</dd>
        <dt className="text-muted">Descrição</dt><dd className="whitespace-pre-wrap">{t.description}</dd>
      </dl>
      <ul className="flex flex-col gap-2">
        {msgs.map((m) => <li key={m.id} className={`max-w-[85%] rounded-2xl p-3.5 ${m.author === 'staff' ? 'self-end bg-brand-50' : 'self-start bg-surface'}`}><p className="text-xs text-muted">{m.author === 'staff' ? 'Equipa' : 'Cliente'} · {formatDate(m.createdAt, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>{m.body}</li>)}
      </ul>
      <form action={updateTicket} className="card flex flex-col gap-3.5 p-6">
        <input type="hidden" name="id" value={t.id} />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="label">Estado<select className="field" name="status" defaultValue={t.status}><option value="received">Recebido</option><option value="in_review">Em análise</option><option value="assigned">Técnico atribuído</option><option value="resolved">Resolvido</option></select></label>
          <label className="label">Técnico<input className="field" name="assignee" defaultValue={t.assignee ?? ''} /></label>
        </div>
        <label className="label">Resposta ao cliente (visível no site; envia SMS)<textarea className="field min-h-24 py-3" name="reply" /></label>
        <button className="btn-primary self-start">Guardar</button>
      </form>
    </div>
  );
}
