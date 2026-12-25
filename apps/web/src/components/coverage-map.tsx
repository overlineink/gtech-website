'use client';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { subscribeCoverageAlert } from '@/app/actions/public';
import type { ZoneDTO } from '@/lib/catalog';
import type { FormState } from '@/lib/validation';
import { Icon, type IconName } from './icons';

const K: Record<ZoneDTO['status'], { label: string; tile: string; chip: string; icon: IconName }> = {
  available: { label: 'Disponível', tile: 'bg-ok-bg text-ok-fg border-ok-bar', chip: 'bg-ok-bg text-ok-fg', icon: 'check' },
  expanding: { label: 'Sob consulta', tile: 'bg-warn-bg text-warn-fg border-warn-bar', chip: 'bg-warn-bg text-warn-fg', icon: 'clock' },
  soon: { label: 'Brevemente', tile: 'bg-white text-ink-2 border-dashed border-field', chip: 'bg-mnt-bg text-ink-2', icon: 'dash' },
};

const norm = (v: string) => v.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function CoverageMap({ zones, live, initial }: { zones: ZoneDTO[]; live: Record<string, string>; initial?: string }) {
  const [sel, setSel] = useState(zones.find((z) => z.slug === initial)?.slug ?? zones.find((z) => z.status === 'available')?.slug ?? zones[0].slug);
  const [q, setQ] = useState('');
  const [miss, setMiss] = useState(false);
  const [alert, alertAction, pending] = useActionState<FormState, FormData>(subscribeCoverageAlert, { ok: false });
  const z = zones.find((x) => x.slug === sel)!;
  const k = K[z.status];

  function search(e: React.FormEvent) {
    e.preventDefault();
    const hit = zones.find((x) => norm(q).includes(norm(x.name).split(' ')[0]));
    if (hit) { setSel(hit.slug); setMiss(false); } else setMiss(true);
  }

  return (
    <>
      <form onSubmit={search} className="card flex max-w-[760px] flex-wrap items-end gap-2.5 p-[18px]" role="search">
        <label className="label min-w-[260px] flex-1">Procure pela zona, bairro ou ponto de referência
          <input className="field" value={q} onChange={(e) => { setQ(e.target.value); setMiss(false); }} placeholder="Ex.: Talatona, Camama" aria-describedby={miss ? 'e-q' : undefined} aria-invalid={miss} />
        </label>
        <button className="btn-primary">Procurar</button>
        {miss && <p id="e-q" role="alert" className="err w-full">Não encontrámos essa morada. Escolha a zona no mapa ou tente o nome do município.</p>}
      </form>

      <div className="flex flex-wrap items-stretch gap-6">
        <div className="card flex min-w-0 flex-[1_1_620px] flex-col gap-3 p-6">
          <div className="flex justify-between text-[13px] text-muted"><span>Província de Luanda · mapa esquemático</span><span aria-hidden="true">N ↑</span></div>
          <div role="group" aria-label="Zonas" className="grid auto-rows-[100px] grid-cols-2 gap-2.5 md:grid-cols-4">
            {zones.map((x) => {
              const kk = K[x.status];
              const on = x.slug === sel;
              return (
                <button key={x.slug} type="button" aria-pressed={on} onClick={() => { setSel(x.slug); }}
                  style={{ ['--c' as string]: x.mapCol, ['--r' as string]: x.mapRow }}
                  className={`flex flex-col items-start justify-between rounded-[18px] border-[1.5px] px-4 py-3.5 text-left md:[grid-column:var(--c)] md:[grid-row:var(--r)] ${kk.tile} ${on ? 'outline-solid outline-[3px] outline-ink' : ''}`}>
                  <Icon name={on ? 'check' : kk.icon} size={18} strokeWidth={2.8} />
                  <span><span className="block font-display font-semibold">{x.name}</span><span className="text-[13px] font-medium">{kk.label}</span></span>
                </button>
              );
            })}
          </div>
          <p className="text-[13px] text-muted">Mapa esquemático. As zonas e prazos são atualizados pela equipa no painel.</p>
        </div>

        <aside className="card flex min-w-0 flex-[1_1_340px] flex-col gap-1.5 p-7" aria-live="polite">
          <div className="mb-2 flex items-center justify-between gap-2.5"><h2 className="text-[26px] font-semibold">{z.name}</h2><span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${k.chip}`}>{k.label}</span></div>
          {[
            ['Tecnologia', z.technology],
            ['Velocidade máxima', z.maxSpeed ?? '—'],
            ['Prazo de instalação', z.installEta],
            ...(z.forecast ? [['Previsão', z.forecast]] : []),
            ['Estado agora', live[z.slug] ?? '—'],
          ].map(([a, b]) => (
            <p key={a} className="flex justify-between gap-3 border-t border-line py-2.5 text-[15px]"><span className="text-muted">{a}</span><span className="text-right font-medium">{b}</span></p>
          ))}
          {z.status !== 'soon' ? (
            <Link href={`/instalacao?zona=${z.slug}`} className="btn-primary mt-3">{z.status === 'available' ? `Pedir instalação em ${z.name}` : 'Pedir estudo de viabilidade'}</Link>
          ) : alert.ok ? <p role="status" className="mt-3 font-semibold text-ok-fg">{alert.message}</p> : (
            <form action={alertAction} className="mt-3 flex flex-col gap-2.5">
              <input type="hidden" name="zone" value={z.slug} /><input type="hidden" name="neighborhood" value={q} />
              <label className="label">Telemóvel para o aviso
                <input className="field" name="phone" type="tel" inputMode="numeric" autoComplete="tel" required placeholder="9XX XXX XXX" aria-invalid={!!alert.errors?.phone} aria-describedby={alert.errors?.phone ? 'e-al' : undefined} />
              </label>
              {alert.errors?.phone && <p id="e-al" className="err">{alert.errors.phone}</p>}
              <button className="btn-primary" disabled={pending}>Avisem-me quando chegar</button>
            </form>
          )}
        </aside>
      </div>
    </>
  );
}
