import { and, eq } from 'drizzle-orm';
import { notFound, redirect } from 'next/navigation';
import { company } from '@data/site-content';
import { db, schema as s } from '@/db';
import { PrintButton } from '@/components/print-button';
import { formatDate, formatKz } from '@/lib/format';
import { getCustomerSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function ReciboPage({ params }: { params: Promise<{ numero: string }> }) {
  const session = await getCustomerSession();
  if (!session) redirect('/cliente');
  const numero = decodeURIComponent((await params).numero);
  const [row] = await db.select({ inv: s.invoices, c: s.customers }).from(s.invoices).innerJoin(s.customers, eq(s.customers.id, s.invoices.customerId))
    .where(and(eq(s.invoices.number, numero), eq(s.invoices.customerId, session.customerId))).limit(1);
  if (!row || row.inv.status !== 'paid') notFound();
  return (
    <main className="mx-auto flex max-w-[720px] flex-col gap-6 p-10 print:p-0">
      <div className="flex items-start justify-between"><img src="/logo.png" alt="G Tecnologia" className="h-12 w-auto" /><PrintButton /></div>
      <h1 className="text-3xl font-semibold">Recibo · {row.inv.number}</h1>
      <dl className="grid grid-cols-[180px_1fr] gap-y-2 text-[15px]">
        <dt className="text-muted">Cliente</dt><dd>{row.c.name} ({row.c.code})</dd>
        <dt className="text-muted">Período</dt><dd>{row.inv.period}</dd>
        <dt className="text-muted">Valor</dt><dd className="font-semibold">{formatKz(row.inv.amountKz)}</dd>
        <dt className="text-muted">Pago em</dt><dd>{row.inv.paidAt ? formatDate(row.inv.paidAt, { day: 'numeric', month: 'long', year: 'numeric' }) : '—'}</dd>
      </dl>
      <p className="border-t border-line pt-4 text-[13px] text-muted">{company.legalName} · NIF {company.nif} · {company.address}. Este recibo não substitui a fatura fiscal.</p>
    </main>
  );
}
