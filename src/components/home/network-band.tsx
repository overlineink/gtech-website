import Link from 'next/link';
import type { ServiceState } from '@/lib/status';
import { STATE_STYLE } from '../status-ui';
import { Icon } from '../icons';
import { NetworkArcs } from '../network-arcs';
import { BrandArcs } from '../art/brand-arcs';

const DARK_CHIP: Record<ServiceState, string> = {
  ok: 'bg-[#123D2A] text-[#7EE2A8]',
  degraded: 'bg-[#4A3500] text-[#FFD27A]',
  outage: 'bg-[#4D1220] text-[#FF9AAA]',
  maintenance: 'bg-[#2A2F3D] text-[#C8CEDC]',
};

export function NetworkBand({ items, updated }: { items: { id: number; name: string; state: ServiceState }[]; updated: string }) {
  return (
    <section aria-labelledby="h-rede" className="slant-tb relative overflow-hidden bg-ink text-white">
      <BrandArcs id="ba-rede" className="absolute -left-24 bottom-[3vw] w-[520px] opacity-25" />
      <div className="wrap relative grid items-center gap-10 py-[calc(4vw+56px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col gap-4">
          <h2 id="h-rede" className="text-[36px] font-extrabold leading-[1.05] text-white sm:text-[48px]">A nossa rede, à vista de todos.</h2>
          <p className="max-w-[460px] text-lg text-[#C8CEDC]">Se houver uma falha na sua zona, sabe primeiro aqui — com a causa, o que estamos a fazer e a previsão. Também avisamos por SMS.</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Link href="/estado" className="btn-light">Ver estado da rede</Link>
            <Link href="/estado" className="btn-ghost-light">Receber alertas por SMS</Link>
          </div>
        </div>
        <div className="flex flex-col gap-2 rounded-2xl bg-white/5 p-6 ring-1 ring-white/10 sm:p-8">
          <div className="mb-2 flex items-center justify-between gap-3">
            <NetworkArcs states={items.map((x) => x.state)} gradientId="gk-band" className="h-14 w-auto" />
            <span className="text-sm text-[#AAB2C5]">Atualizado {updated}</span>
          </div>
          <ul>
            {items.map((x) => {
              const st = STATE_STYLE[x.state];
              return (
                <li key={x.id} className="flex items-center justify-between gap-3 border-t border-white/10 py-3.5">
                  <span className="text-[17px]">{x.name}</span>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-bold ${DARK_CHIP[x.state]}`}><Icon name={st.icon} size={14} strokeWidth={3} />{st.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
