import type { Metadata } from 'next';
import Link from 'next/link';
import { company } from '@data/site-content';
import { WarnTriangle } from '@/components/icons';
import { Shell } from '@/components/shell';
import { SupportCenter } from '@/components/forms/support-center';
import { PageHero } from '@/components/page-hero';
import { STATE_LABEL, getStatusSummary } from '@/lib/status';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Suporte ao cliente 24 horas',
  description: 'Abra um ticket de suporte ou acompanhe um pedido. Apoio 24 horas por WhatsApp, telefone (924 423 712) ou e-mail.',
  alternates: { canonical: '/suporte' },
  openGraph: { url: '/suporte' },
};

export default async function SuportePage({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  const status = await getStatusSummary();
  const inc = status.active[0];
  return (
    <Shell current="Suporte">
      <PageHero kicker="Apoio 24 horas" title="Como podemos ajudar?" lede={<p>Abra um ticket, acompanhe um pedido ou fale connosco por WhatsApp e telefone, a qualquer hora.</p>} />
      <section className="wrap flex flex-col gap-5 pt-10">
        {inc && (
          <Link href="/estado" className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-warn-bg px-[22px] py-[18px] text-warn-fg hover:text-warn-fg">
            <span className="flex items-center gap-3 text-[15px]"><WarnTriangle />
              {inc.zoneName ? `Está em ${inc.zoneName}? ` : ''}Já sabemos: {STATE_LABEL[inc.severity].toLowerCase()} — {inc.serviceName}. Estamos a resolver; não precisa de abrir ticket.</span>
            <span className="font-semibold underline">Ver estado da rede</span>
          </Link>
        )}
      </section>
      <section className="wrap flex flex-wrap items-start gap-6 pb-20 pt-5">
        <div className="flex min-w-0 flex-[1_1_620px] flex-col gap-5">
          <SupportCenter initialCategory={categoria} sla={company.supportSla} />
        </div>
        <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
          <Link href="/#diagnostico" className="card flex flex-col gap-2.5 bg-ink p-7 text-white hover:text-white">
            <span className="font-display text-xl font-semibold">Sem internet?</span>
            <span className="text-[#C8CEDC]">Faça o diagnóstico rápido em 3 perguntas. Muitas vezes resolve-se em 2 minutos.</span>
            <span className="font-semibold text-[#9FB8FF]">Começar diagnóstico →</span>
          </Link>
          <div className="card flex flex-col p-7">
            <h2 className="mb-1.5 text-lg font-semibold">Outros canais</h2>
            {[
              ['WhatsApp · 24h', company.whatsapp.label, company.whatsapp.href],
              ['Telefone · 24h', company.phone24h.label, company.phone24h.href],
              ['E-mail', company.email.label, company.email.href],
            ].map(([a, b, h]) => (
              <a key={a} href={h} className="flex justify-between gap-2.5 border-t border-line py-3 text-[15px] text-ink hover:text-ink"><span>{a}</span><span className="text-muted">{b}</span></a>
            ))}
          </div>
        </aside>
      </section>
    </Shell>
  );
}
