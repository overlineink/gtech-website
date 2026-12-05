import type { Metadata } from 'next';
import { CoverageMap } from '@/components/coverage-map';
import { Icon } from '@/components/icons';
import { Shell } from '@/components/shell';
import { getCatalog } from '@/lib/catalog';
import { formatDate } from '@/lib/format';
import { STATE_LABEL, getNetworkStatus } from '@/lib/status';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Zonas de cobertura', description: 'Veja onde a rede da G Tecnologia já chega em Luanda e as zonas em expansão.' };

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
      <section className="wrap flex flex-col gap-5 pb-20 pt-14">
        <h1 className="text-[40px] font-semibold sm:text-[52px]">Onde a rede já chega</h1>
        <ul className="flex flex-wrap gap-5 text-sm text-ink-2" aria-label="Legenda">
          <li className="flex items-center gap-1.5"><Icon name="check" size={16} strokeWidth={3} className="text-ok-fg" />Disponível</li>
          <li className="flex items-center gap-1.5"><Icon name="clock" size={16} className="text-warn-fg" />Sob consulta (verificamos a linha de vista da antena)</li>
          <li className="flex items-center gap-1.5"><Icon name="dash" size={16} strokeWidth={3} />Brevemente</li>
        </ul>
        <CoverageMap zones={zones} live={live} initial={zona} />
      </section>
    </Shell>
  );
}
