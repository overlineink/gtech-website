import type { Metadata } from 'next';
import Link from 'next/link';
import { CoverageMap } from '@/components/coverage-map';
import { JsonLd, breadcrumbLd } from '@/components/json-ld';
import { Icon } from '@/components/icons';
import { Shell } from '@/components/shell';
import { getCatalog } from '@/lib/catalog';
import { formatDate } from '@/lib/format';
import { PageHero } from '@/components/page-hero';
import { STATE_LABEL, getNetworkStatus } from '@/lib/status';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Zonas de cobertura — internet em Cacuaco e Luanda',
  description: 'Veja onde a internet da G Tecnologia já chega: disponível em Cacuaco e sob consulta em Luanda Centro, Cazenga, Viana, Talatona, Kilamba, Icolo e Bengo e Belas.',
  alternates: { canonical: '/cobertura' },
  openGraph: { url: '/cobertura' },
};

export default async function CoberturaPage({ searchParams }: { searchParams: Promise<{ zona?: string }> }) {
  const { zona } = await searchParams;
  const { zones } = await getCatalog();
  // Estado atual por zona (incidentes e manutenções que afetam cada zona)
  const live: Record<string, string> = {};
  await Promise.all(zones.filter((z) => z.status !== 'soon').map(async (z) => {
    const st = await getNetworkStatus(z.slug);
    const m = st.upcoming[0];
    live[z.slug] = st.overall !== 'ok' ? STATE_LABEL[st.overall] : m ? `Normal · manutenção a ${formatDate(m.startsAt, { day: 'numeric', month: 'short' })}` : 'Normal';
  }));

  return (
    <Shell current="Cobertura">
      <JsonLd data={breadcrumbLd([{ name: 'Início', path: '/' }, { name: 'Cobertura', path: '/cobertura' }])} />
      <PageHero kicker="Cobertura" title="Onde a rede já chega" lede={<p>Disponível em Cacuaco e sob consulta noutras zonas de Luanda, depois de verificarmos a linha de vista da antena.</p>} />
      <section className="wrap flex flex-col gap-5 pb-20 pt-10">
        <ul className="flex flex-wrap gap-5 text-sm text-ink-2" aria-label="Legenda">
          <li className="flex items-center gap-1.5"><Icon name="check" size={16} strokeWidth={3} className="text-ok-fg" />Disponível</li>
          <li className="flex items-center gap-1.5"><Icon name="clock" size={16} className="text-warn-fg" />Sob consulta (verificamos a linha de vista da antena)</li>
          <li className="flex items-center gap-1.5"><Icon name="dash" size={16} strokeWidth={3} />Brevemente</li>
        </ul>
        <CoverageMap zones={zones} live={live} initial={zona} />
        <nav aria-labelledby="h-zonas" className="mt-6 flex flex-col gap-3">
          <h2 id="h-zonas" className="text-[24px] font-semibold">Internet por zona</h2>
          <ul className="flex flex-wrap gap-2.5">
            {zones.map((z) => <li key={z.slug}><Link href={`/cobertura/${z.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-[15px]">Internet em {z.name}</Link></li>)}
          </ul>
        </nav>
      </section>
    </Shell>
  );
}
