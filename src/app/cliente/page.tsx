import type { Metadata } from 'next';
import Link from 'next/link';
import { and, desc, eq, or } from 'drizzle-orm';
import { logoutAction } from '@/app/actions/customer';
import { db, schema as s } from '@/db';
import { LoginForm } from '@/components/forms/login-form';
import { PayPanel } from '@/components/forms/pay-panel';
import { Shell } from '@/components/shell';
import { StateChip } from '@/components/status-ui';
import { formatDate, formatKz, formatPhone, speedLabel } from '@/lib/format';
import { getCustomerSession } from '@/lib/session';
import { getNetworkStatus } from '@/lib/status';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Área de Cliente', robots: { index: false } };

const TICKET_LABEL = { received: ['Recebido', 'bg-mnt-bg text-mnt-fg'], in_review: ['Em análise', 'bg-brand-50 text-brand-700'], assigned: ['Técnico atribuído', 'bg-brand-50 text-brand-700'], resolved: ['Resolvido', 'bg-ok-bg text-ok-fg'] } as const;
const INSTALL_LABEL = { received: 'Recebido', scheduled: 'Visita marcada', installed: 'Instalado', cancelled: 'Cancelado' } as const;

function monthLabel(period: string) {
  const [y, m] = period.split('-').map(Number);
  const t = new Intl.DateTimeFormat('pt-PT', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 15)));
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export default async function ClientePage() {
  const session = await getCustomerSession();
  const [customer] = session ? await db.select().from(s.customers).where(eq(s.customers.id, session.customerId)).limit(1) : [];

  if (!customer) {
    return (
      <Shell>
        <section className="wrap flex flex-wrap items-center gap-12 pb-20 pt-16">
          <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-4">
            <h1 className="text-[40px] font-semibold leading-[1.05] sm:text-[52px]">Área de Cliente</h1>
            <p className="max-w-[460px] text-lg text-muted">Pague faturas, acompanhe tickets e pedidos, e veja o estado da rede na sua zona. Entra só com o número de telemóvel.</p>
          </div>
          <LoginForm />
        </section>
      </Shell>
    );
  }

  const [plan] = customer.planId ? await db.select().from(s.plans).where(eq(s.plans.id, customer.planId)).limit(1) : [];
  const [zone] = customer.zoneId ? await db.select().from(s.zones).where(eq(s.zones.id, customer.zoneId)).limit(1) : [];
  const [invoices, tickets, installs, zoneStatus] = await Promise.all([
    db.select().from(s.invoices).where(eq(s.invoices.customerId, customer.id)).orderBy(desc(s.invoices.period)),
    db.select().from(s.tickets).where(or(eq(s.tickets.customerId, customer.id), eq(s.tickets.phone, customer.phone))).orderBy(desc(s.tickets.createdAt)).limit(5),
    db.select().from(s.installationRequests).where(and(or(eq(s.installationRequests.customerId, customer.id), eq(s.installationRequests.phone, customer.phone)))).orderBy(desc(s.installationRequests.createdAt)).limit(3),
    zone ? getNetworkStatus(zone.slug) : null,
  ]);
  const open = invoices.filter((i) => i.status === 'open');
  const past = invoices.filter((i) => i.status !== 'open');
  const nextMaint = zoneStatus?.upcoming[0];
  // Pagamento confirmado há pouco (pelo próprio cliente ou pelo webhook): mostra a confirmação com o recibo.
  const justPaid = past.find((i) => i.status === 'paid' && i.paidAt && Date.now() - i.paidAt.getTime() < 15 * 60_000);

  return (
    <Shell>
      <section className="wrap flex flex-col gap-6 pb-20 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-[15px] text-muted">Cliente {customer.code}{zone ? ` · ${zone.name}` : ''}</p><h1 className="text-[36px] font-semibold sm:text-[44px]">Olá, {customer.name.split(' ')[0]}.</h1></div>
          <form action={logoutAction}><button className="btn-outline">Sair</button></form>
        </div>

        <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))]">
          {open.length === 0 ? (
            justPaid ? (
              <div role="status" className="card flex flex-col gap-3 bg-ok-bg p-7 text-ok-fg">
                <h2 className="text-lg font-semibold">Pagamento recebido. Obrigado!</h2>
                <p>A fatura {justPaid.number} ({formatKz(justPaid.amountKz)}) está paga.</p>
                <Link href={`/cliente/recibo/${encodeURIComponent(justPaid.number)}`} className="btn-primary self-start">Ver recibo</Link>
              </div>
            ) : <div className="card flex flex-col gap-3 bg-ok-bg p-7 text-ok-fg"><h2 className="text-lg font-semibold">Faturas em dia</h2><p>Não tem faturas por pagar. Obrigado!</p></div>
          ) : open.map((inv) => (
            <div key={inv.id} className="card flex flex-col gap-4 bg-ink p-7 text-white">
              <div className="flex items-center justify-between gap-2.5"><h2 className="text-lg font-semibold text-white">Fatura de {monthLabel(inv.period).split(' ')[0].toLowerCase()}</h2><span className="rounded-full bg-warn-bg px-3 py-1 text-xs font-semibold text-warn-fg">Por pagar</span></div>
              <p className="font-display text-5xl font-semibold">{formatKz(inv.amountKz).replace(' Kz', '')} <span className="text-xl">Kz</span></p>
              <p className="text-[#C8CEDC]">Vence a {formatDate(inv.dueDate, { day: 'numeric', month: 'long', year: 'numeric' })} · {inv.number}</p>
              <PayPanel invoiceId={inv.id} invoiceNumber={inv.number} defaultPhone={formatPhone(customer.phone)} />
            </div>
          ))}

          <div className="card flex flex-col gap-1.5 p-7">
            <h2 className="mb-2 text-lg font-semibold">O meu serviço</h2>
            {[
              ['Plano', plan ? `${plan.name} · ${speedLabel(plan.downloadMbps)} Mbps` : '—'],
              ['Morada', customer.address ?? '—'],
            ].map(([a, b]) => <p key={a} className="flex justify-between gap-3 border-t border-line py-2.5 text-[15px]"><span className="text-muted">{a}</span><b>{b}</b></p>)}
            <p className="flex items-center justify-between gap-3 border-t border-line py-2.5 text-[15px]"><span className="text-muted">Rede na minha zona</span>{zoneStatus ? <StateChip state={zoneStatus.overall} /> : '—'}</p>
            <p className="flex justify-between gap-3 border-t border-line py-2.5 text-[15px]"><span className="text-muted">Próxima manutenção</span><b>{nextMaint ? `${formatDate(nextMaint.startsAt, { day: 'numeric', month: 'short' })}` : 'Nenhuma prevista'}</b></p>
            <div className="mt-2.5 flex flex-wrap gap-2.5"><Link href="/#planos" className="btn-outline">Mudar de plano</Link><Link href="/#diagnostico" className="btn-outline">Estou sem internet</Link></div>
          </div>

          <div className="card flex flex-col gap-1.5 p-7">
            <h2 className="mb-2 text-lg font-semibold">Tickets e pedidos</h2>
            {tickets.length === 0 && installs.length === 0 && <p className="border-t border-line py-2.5 text-muted">Sem tickets nem pedidos.</p>}
            {tickets.map((t) => (
              <p key={t.id} className="flex items-center justify-between gap-3 border-t border-line py-2.5 text-[15px]"><span><b>{t.code}</b> · {t.category}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${TICKET_LABEL[t.status][1]}`}>{TICKET_LABEL[t.status][0]}</span></p>
            ))}
            {installs.map((r) => (
              <p key={r.id} className="flex items-center justify-between gap-3 border-t border-line py-2.5 text-[15px]"><span><b>{r.code}</b> · Instalação · {formatDate(r.visitDate, { day: 'numeric', month: 'short' })}</span>
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{INSTALL_LABEL[r.status]}</span></p>
            ))}
            <Link href="/suporte" className="btn-primary mt-2.5 self-start">Abrir novo ticket</Link>
          </div>

          <div className="card flex flex-col gap-1.5 p-7">
            <h2 className="mb-2 text-lg font-semibold">Faturas anteriores</h2>
            {past.length === 0 && <p className="border-t border-line py-2.5 text-muted">Ainda não há faturas anteriores.</p>}
            {past.map((inv) => (
              <p key={inv.id} className="flex justify-between gap-3 border-t border-line py-2.5 text-[15px]"><span>{monthLabel(inv.period)}</span>
                <span className="flex gap-3.5"><span className="font-semibold text-ok-fg">{inv.status === 'paid' ? 'Paga' : 'Anulada'}</span><Link href={`/cliente/recibo/${encodeURIComponent(inv.number)}`}>Recibo</Link></span></p>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  );
}
