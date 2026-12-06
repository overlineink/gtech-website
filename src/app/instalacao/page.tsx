import type { Metadata } from 'next';
import { installation, upsells } from '@data/site-content';
import { InstallWizard } from '@/components/forms/install-wizard';
import { Shell } from '@/components/shell';
import { getCatalog } from '@/lib/catalog';
import { PageHero } from '@/components/page-hero';
import { LUANDA_OFFSET_MS } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Pedir instalação de internet',
  description: 'Peça a instalação da internet G Tecnologia em 4 passos e escolha o dia da visita do técnico. Instalação 75 000 Kz + 1.ª mensalidade; planos desde 15 000 Kz/mês.',
  alternates: { canonical: '/instalacao' },
  openGraph: { url: '/instalacao' },
};

/** Próximos 5 dias úteis a partir de amanhã (hora de Luanda). */
function nextWorkingDays(n = 5) {
  const out: { iso: string; weekday: string; day: string; month: string }[] = [];
  const t = new Date(Date.now() + LUANDA_OFFSET_MS);
  const d = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + 1, 12));
  while (out.length < n) {
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) {
      out.push({
        iso: d.toISOString().slice(0, 10),
        weekday: new Intl.DateTimeFormat('pt-PT', { weekday: 'long', timeZone: 'UTC' }).format(d),
        day: String(d.getUTCDate()),
        month: new Intl.DateTimeFormat('pt-PT', { month: 'long', timeZone: 'UTC' }).format(d),
      });
    }
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

export default async function InstalacaoPage({ searchParams }: { searchParams: Promise<{ zona?: string; plano?: string; bairro?: string }> }) {
  const sp = await searchParams;
  const { zones, plans } = await getCatalog();
  return (
    <Shell>
      <PageHero kicker="Aderir à G Tecnologia" title="Pedir instalação" lede={<p>Quatro passos: zona, plano, morada e o dia da visita do técnico. Confirmamos por SMS.</p>} />
      <section className="wrap flex flex-col gap-6 pb-20 pt-10">
        <InstallWizard zones={zones} plans={plans} days={nextWorkingDays()} initial={{ zone: sp.zona, plan: sp.plano, neighborhood: sp.bairro }}
          commitmentMonths={installation.commitmentMonths} installFeeKz={installation.feeKz} firstMonthUpfront={installation.firstMonthUpfront} meshKz={upsells.meshPoint.monthlyKz} upsKz={upsells.miniUps.priceKz} />
      </section>
    </Shell>
  );
}
